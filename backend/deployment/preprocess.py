# Deterministic fundus preprocessing. Used by training AND serving. Operates on BGR uint8 images.
import cv2, numpy as np
PREPROC_VERSION = "1.0.0"

def crop_fundus(img, thr=10, min_px=5):
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    m = gray > thr
    rows, cols = np.where(m.sum(1) > min_px)[0], np.where(m.sum(0) > min_px)[0]
    if len(rows) < 10 or len(cols) < 10:      # failed mask (almost black image) -> keep original
        return img
    return img[rows.min():rows.max() + 1, cols.min():cols.max() + 1]

def pad_square(img):
    h, w = img.shape[:2]; s = max(h, w); top, left = (s - h) // 2, (s - w) // 2
    return cv2.copyMakeBorder(img, top, s - h - top, left, s - w - left, cv2.BORDER_CONSTANT, value=0)

def base_preprocess(img, size=512):            # P1 (this is what we store)
    return cv2.resize(pad_square(crop_fundus(img)), (size, size), interpolation=cv2.INTER_AREA)

def resize_only(img, size=512):                # P0 (winner-style; needs the raw image)
    return cv2.resize(img, (size, size), interpolation=cv2.INTER_AREA)

def _circle_mask(img, frac=0.48):
    m = np.zeros(img.shape[:2], np.uint8)
    cv2.circle(m, (img.shape[1] // 2, img.shape[0] // 2), int(img.shape[0] * frac), 255, -1)
    return cv2.bitwise_and(img, img, mask=m)

def ben_graham(img):                           # P2 (applied on a P1 image)
    sigma = img.shape[0] / 60
    return _circle_mask(cv2.addWeighted(img, 4, cv2.GaussianBlur(img, (0, 0), sigma), -4, 128))

def clahe_lab(img, clip=2.0, tile=8):          # P3
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
    lab[:, :, 0] = cv2.createCLAHE(clipLimit=clip, tileGridSize=(tile, tile)).apply(lab[:, :, 0])
    return cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)

def green_clahe(img, clip=2.0, tile=8):        # P4 (green channel replicated to 3 channels)
    g = cv2.createCLAHE(clipLimit=clip, tileGridSize=(tile, tile)).apply(img[:, :, 1])
    return cv2.merge([g, g, g])

VARIANTS = {"p1_base": lambda x: x, "p2_graham": ben_graham, "p3_clahe": clahe_lab, "p4_green": green_clahe}
def apply_variant(p1_img, name):
    return VARIANTS[name](p1_img)
