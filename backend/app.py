"""FastAPI backend. Run:  uvicorn app:app --host 0.0.0.0 --port 8000      (set DR_DEPLOY_DIR if the deployment folder is elsewhere)"""
import os, time, json
import numpy as np, cv2
from fastapi import FastAPI, UploadFile, File, HTTPException, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
import quality

MAX_BYTES = 10 * 1024 * 1024
app = FastAPI(title="DR screening API (research prototype)", version="1.0")
app.add_middleware(CORSMiddleware, allow_origins=os.environ.get("DR_CORS", "http://localhost:5173,http://localhost:3000").split(","), allow_methods=["*"], allow_headers=["*"])
_SERVICE = {}

def get_service():
    if "svc" not in _SERVICE:
        from inference import DRService          # imported lazily so the API can be unit-tested without torch
        _SERVICE["svc"] = DRService(os.environ.get("DR_DEPLOY_DIR", "deployment"))
    return _SERVICE["svc"]

@app.get("/health")
def health(): return {"status": "ok"}

@app.get("/model-info")
def model_info(svc=Depends(get_service)): return svc.info()

@app.post("/predict")
async def predict(image: UploadFile = File(...), alpha: float = Query(0.05), svc=Depends(get_service)):
    if image.content_type not in ("image/png", "image/jpeg"): raise HTTPException(415, "only PNG or JPEG images are accepted")
    raw = await image.read()
    if len(raw) > MAX_BYTES: raise HTTPException(413, "file larger than 10 MB")
    bgr = cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_COLOR)
    if bgr is None: raise HTTPException(422, "could not decode the image")
    try: q = quality.analyse(bgr, svc.cfg["quality_thresholds"]); t0 = time.perf_counter(); r = svc.predict(bgr, alpha)
    except ValueError as e: raise HTTPException(422, str(e))
    decision = r["decision"]
    if decision == "no_refer" and q["blocking"]: decision = "defer"          # cannot rule disease out on a poor image: defer = treat like refer
    return {"decision": decision, "model_decision": r["decision"], "probability": r["probability"], "threshold": r["threshold"], "alpha": alpha, "exit_used": r["exit_used"], "gflops_used": r["gflops_used"],
            "quality": {"ok": q["ok"], "warnings": q["warnings"]}, "gradcam_png_base64": None, "latency_ms": round((time.perf_counter() - t0) * 1e3, 1), "model_version": svc.cfg["version"]}
