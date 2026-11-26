"""Risk-controlled early-exit decision rule. Pure numpy: the SAME code is used by the notebook (to verify) and by the backend (to serve)."""
import numpy as np

def band(theta_k, lam):
    """theta_k = (rho, kappa). Returns (refer_threshold, no_refer_threshold) for an early exit."""
    rho, kappa = theta_k
    return (lam if kappa == 1.0 else min(kappa * lam, 0.9999)), rho * lam

def step(k, p, lam, theta, n_exits):
    """Decision at exit k for ONE image given its calibrated probability p. Returns 'refer', 'no_refer' or None (= go deeper)."""
    if k == n_exits - 1:
        return "refer" if p >= lam else "no_refer"
    phi, psi = band(theta[k], lam)
    if p >= phi: return "refer"
    if p <= psi: return "no_refer"
    return None

def policy_vec(P, lam, theta):
    """Vectorised version used for evaluation. P: [K, n] calibrated probabilities. Returns (refer bool [n], exit index [n])."""
    Kx, n = P.shape; dec = P[-1] >= lam; ex = np.full(n, Kx - 1); done = np.zeros(n, bool)
    for k in range(Kx - 1):
        phi, psi = band(theta[k], lam); pe = (~done) & (P[k] >= phi); ne = (~done) & (~pe) & (P[k] <= psi)
        dec[pe] = True; dec[ne] = False; ex[pe | ne] = k; done |= (pe | ne)
    return dec, ex

LAM_GRID = np.unique(np.r_[0.0, np.geomspace(1e-4, 0.5, 300), np.linspace(0.5, 0.9999, 150)])

def crc_lambda(P_pos, alpha, theta, grid=LAM_GRID):
    """Conformal risk control for the missed-referable rate. P_pos: [K, n_pos] calibrated probabilities of LABELLED REFERABLE images of the site.
    Largest lambda with (misses + 1) / (n_pos + 1) <= alpha. Returns (lambda, valid). valid=False -> too few positives: lambda=0 (refer everything)."""
    n = P_pos.shape[1]; best, ok = 0.0, False
    for lam in grid:
        dec, _ = policy_vec(P_pos, lam, theta)
        if (int((~dec).sum()) + 1) / (n + 1) <= alpha: best, ok = float(lam), True
    return best, ok
