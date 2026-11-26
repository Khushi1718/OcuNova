"""Loads the trained 3-exit model and runs REAL early exit: later stages of the network are only computed when the policy says 'go deeper'."""
import json, os, importlib.util, time
import numpy as np, cv2, torch, torch.nn as nn, timm
from policy import step

sigmoid = lambda z: 1.0 / (1.0 + np.exp(-z))

class ExitHead(nn.Module):
    def __init__(self, c):
        super().__init__(); self.net = nn.Sequential(nn.Conv2d(c, 128, 3, padding=1, bias=False), nn.BatchNorm2d(128), nn.ReLU(inplace=True), nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Dropout(0.1), nn.Linear(128, 2))
    def forward(self, x): return self.net(x)

class MultiExit(nn.Module):   # identical to the training notebook (state-dict keys match)
    def __init__(self, size, taps):
        super().__init__(); self.backbone = timm.create_model("efficientnet_b0", pretrained=False, num_classes=0); b = self.backbone; chans = []; self.taps = tuple(taps)
        with torch.no_grad():
            b.eval(); x = b.bn1(b.conv_stem(torch.zeros(1, 3, size, size)))
            for i, blk in enumerate(b.blocks):
                x = blk(x)
                if i in self.taps: chans.append(x.shape[1])
            d = b.forward_head(b.bn2(b.conv_head(x))).shape[1]
        self.heads = nn.ModuleList([ExitHead(c) for c in chans]); self.ref, self.grade = nn.Linear(d, 1), nn.Linear(d, 1)

class DRService:
    def __init__(self, deploy_dir="deployment", device=None):
        self.dir = deploy_dir; self.cfg = json.load(open(os.path.join(deploy_dir, "deployment_config.json")))
        spec = importlib.util.spec_from_file_location("dr_preprocess", os.path.join(deploy_dir, "preprocess.py")); self.pp = importlib.util.module_from_spec(spec); spec.loader.exec_module(self.pp)
        self.dev = torch.device(device or ("cuda" if torch.cuda.is_available() else "cpu")); c = self.cfg
        self.model = MultiExit(c["size"], c["taps"]).to(self.dev); self.model.load_state_dict(torch.load(os.path.join(deploy_dir, c["model_file"]), map_location=self.dev)); self.model.eval()
        self.T = np.array(c["temperatures"]); self.gf = c["gflops_per_exit"]; self.n = len(self.gf); self.mean, self.std = np.array(c["norm_mean"]), np.array(c["norm_std"]); self.override = {}
        p = os.path.join(deploy_dir, "site_override.json")
        if os.path.exists(p): self.override = json.load(open(p))

    def info(self):
        c = self.cfg; return dict(model_version=c["version"], backbone="efficientnet_b0 (3 exits)", input_size=c["size"], alphas=sorted(float(a) for a in c["operating_points"]), gflops_per_exit=self.gf, preprocess_md5=c.get("preprocess_md5"), trained_on="APTOS 2019", site_recalibrated=bool(self.override), note=c.get("note", ""))

    def operating_point(self, alpha):
        key = str(alpha); ops = self.cfg["operating_points"]
        if key not in ops: raise ValueError(f"alpha must be one of {sorted(ops)}")
        op = dict(ops[key]); 
        if key in self.override: op["lam"] = self.override[key]["lam"]
        return op

    def _tensor(self, bgr):
        c = self.cfg; im = cv2.cvtColor(self.pp.apply_variant(self.pp.base_preprocess(bgr, c["stored_size"]), c["variant"]), cv2.COLOR_BGR2RGB)
        if im.shape[0] != c["size"]: im = cv2.resize(im, (c["size"], c["size"]), interpolation=cv2.INTER_AREA)
        r = c["recipe"]
        if r.get("pin"):
            x = im.astype(np.float32) / 255.0; mask = x.sum(2) > 0.12
            if mask.sum() >= 100: mu, sd = x[mask].mean(0), x[mask].std(0) + 1e-3; im = (np.clip(np.where(mask[..., None], (x - mu) / sd * self.std + self.mean, 0), 0, 1) * 255).astype(np.uint8)
        if r.get("fovnorm"): h, w = im.shape[:2]; m = np.zeros((h, w), np.uint8); cv2.circle(m, (w // 2, h // 2), int(c["fov_radius"] * min(h, w)), 1, -1); im = im * m[..., None]
        return torch.from_numpy(((im.astype(np.float32) / 255.0 - self.mean) / self.std).transpose(2, 0, 1)[None].astype(np.float32)).to(self.dev)

    @torch.no_grad()
    def predict(self, bgr, alpha=0.05):
        op = self.operating_point(alpha); lam, theta = op["lam"], op["theta"]; x = self._tensor(bgr); b = self.model.backbone; h = b.bn1(b.conv_stem(x)); k = 0; t0 = time.perf_counter()
        for i, blk in enumerate(b.blocks):
            h = blk(h)
            if i in self.model.taps:
                p = float(sigmoid(float(self.model.heads[k](h)[0, 0]) / self.T[k])); act = step(k, p, lam, theta, self.n)
                if act: return dict(decision=act, probability=p, threshold=lam, exit_used=k + 1, gflops_used=self.gf[k], model_ms=(time.perf_counter() - t0) * 1e3)
                k += 1
        p = float(sigmoid(float(self.model.ref(b.forward_head(b.bn2(b.conv_head(h))))[0, 0]) / self.T[-1])); return dict(decision=step(self.n - 1, p, lam, theta, self.n), probability=p, threshold=lam, exit_used=self.n, gflops_used=self.gf[-1], model_ms=(time.perf_counter() - t0) * 1e3)

    @torch.no_grad()
    def all_exit_probs(self, bgr):
        """Calibrated probability of EVERY exit (used for site recalibration, never for serving)."""
        x = self._tensor(bgr); b = self.model.backbone; h = b.bn1(b.conv_stem(x)); out = []
        for i, blk in enumerate(b.blocks):
            h = blk(h)
            if i in self.model.taps: out.append(float(sigmoid(float(self.model.heads[len(out)](h)[0, 0]) / self.T[len(out)])))
        out.append(float(sigmoid(float(self.model.ref(b.forward_head(b.bn2(b.conv_head(h))))[0, 0]) / self.T[-1]))); return out
