"""Re-choose lambda for a NEW hospital / camera from ~100+ labelled images (conformal risk control). Writes deployment/site_override.json, which the API picks up at the next start.
usage: python recalibrate_site.py --deploy deployment --images DIR --labels labels.csv --id-col id --label-col referable --ext .png"""
import argparse, json, os, numpy as np, pandas as pd, cv2
from inference import DRService
from policy import crc_lambda

ap = argparse.ArgumentParser(); ap.add_argument("--deploy", default="deployment"); ap.add_argument("--images", required=True); ap.add_argument("--labels", required=True)
ap.add_argument("--id-col", default="id"); ap.add_argument("--label-col", default="referable"); ap.add_argument("--ext", default=".png"); a = ap.parse_args()
svc = DRService(a.deploy); lab = pd.read_csv(a.labels); pos = lab[lab[a.label_col].astype(int) == 1]; print(f"{len(lab)} labelled images, {len(pos)} referable (only referable images are needed to set lambda)")
P = np.array([svc.all_exit_probs(cv2.imread(os.path.join(a.images, str(i) + a.ext))) for i in pos[a.id_col]]).T; out = {}
for key, op in svc.cfg["operating_points"].items():
    lam, ok = crc_lambda(P, float(key), op["theta"]); out[key] = dict(lam=lam, valid=ok, n_pos=int(P.shape[1]))
    print(f"alpha {key}: new lambda {lam:.4f} (was {op['lam']:.4f})" + ("" if ok else "  WARNING: too few referable images, lambda = 0 refers everything"))
json.dump(out, open(os.path.join(a.deploy, "site_override.json"), "w"), indent=2); print("written site_override.json")
