"""Image-quality checks (same definitions as Phase 1: dark / over-exposed / low contrast / blurry). No torch needed."""
import cv2, numpy as np

def analyse(img_bgr, thr):
    h, w = img_bgr.shape[:2]; gray = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY); fov = gray > 10; inside = gray[fov] if fov.any() else gray.ravel()
    g512 = cv2.resize(gray, (512, max(1, int(512 * h / w))), interpolation=cv2.INTER_AREA)
    s = dict(width=int(w), height=int(h), mean_brightness=float(inside.mean()), std_brightness=float(inside.std()), blur_var=float(cv2.Laplacian(g512, cv2.CV_64F).var()), fov_frac=float(fov.mean()))
    blocking, notes = [], []
    if s["mean_brightness"] < thr["mean_brightness_low"]: blocking.append("image is very dark")
    if s["mean_brightness"] > thr["mean_brightness_high"]: blocking.append("image is over-exposed")
    if s["std_brightness"] < thr["std_brightness_low"]: blocking.append("image has very low contrast")
    if s["blur_var"] < thr["blur_var_low"]: blocking.append("image is blurry")
    if min(h, w) < 256: notes.append("low resolution (< 256 px)")
    if s["fov_frac"] < 0.2: notes.append("retina area looks very small: is this a fundus photo?")
    return dict(ok=not (blocking or notes), blocking=bool(blocking), warnings=blocking + notes, stats=s)
