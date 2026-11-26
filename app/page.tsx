"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

const TITLE = "ocunova";
const TAGLINE =
  "AI-powered retinal screening for early detection of diabetic retinopathy, accessible to everyone.";
const CARD =
  "Redefining the future of diabetic retinopathy screening through advanced artificial intelligence, intelligent retinal image analysis, and early detection technology designed to identify vision-threatening changes with precision, reliability, and speed helping make proactive eye care more accessible to everyone.";

interface Dot {
  x: number;
  y: number;
  baseR: number;
}

interface AmbientDot {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  alpha: number;
}

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sharpRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const subRef = useRef<HTMLParagraphElement | null>(null);
  const dotRef = useRef<HTMLSpanElement | null>(null);

  const shadowPathRef = useRef<SVGPathElement | null>(null);
  const rimGlowRef = useRef<SVGPathElement | null>(null);
  const rimGlassRef = useRef<SVGPathElement | null>(null);
  const rimEdgeRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const sharp = sharpRef.current;
    const titleEl = titleRef.current;
    const subEl = subRef.current;
    const dotEl = dotRef.current;
    const shadowPath = shadowPathRef.current;
    const rimGlow = rimGlowRef.current;
    const rimGlass = rimGlassRef.current;
    const rimEdge = rimEdgeRef.current;

    if (
      !canvas ||
      !sharp ||
      !titleEl ||
      !subEl ||
      !dotEl ||
      !shadowPath ||
      !rimGlow ||
      !rimGlass ||
      !rimEdge
    ) {
      return;
    }

    let activeDots: Dot[] = [];
    let ambientDots: AmbientDot[] = [];
    let canvasW = window.innerWidth;
    let canvasH = window.innerHeight;
    let canvasDpr = 1;
    const g = canvas.getContext("2d");

    /* ───────────── ambient hero background dots ───────────── */
    function initAmbientDots(W: number, H: number) {
      const count = Math.min(180, Math.max(70, Math.floor((W * H) / 9500)));
      ambientDots = [];
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 8 + Math.random() * 14;
        ambientDots.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: 1.2 + Math.random() * 2.2,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.08 + Math.random() * 0.14,
        });
      }
    }

    /* ───────────── halftone density computation ───────────── */
    function computeHalftone() {
      if (!canvas || !titleEl || !subEl || !dotEl) return;
      const W = window.innerWidth,
        H = window.innerHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvasW = W;
      canvasH = H;
      canvasDpr = dpr;

      initAmbientDots(W, H);

      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const o = off.getContext("2d", { willReadFrequently: true });
      if (!o) return;

      o.fillStyle = "#fff";
      o.fillRect(0, 0, W, H);
      const OFF = 20000;

      function paint(el: HTMLElement, sigma: number, color: string) {
        if (!o) return;
        const cs = getComputedStyle(el);
        o.font = cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
        if ("letterSpacing" in o) {
          (o as unknown as { letterSpacing: string }).letterSpacing = "0px";
        }
        o.textBaseline = "alphabetic";
        const asc =
          o.measureText("x").fontBoundingBoxAscent ||
          parseFloat(cs.fontSize) * 0.95;
        o.shadowColor = color;
        o.shadowBlur = sigma * 2;
        o.shadowOffsetX = OFF;
        o.shadowOffsetY = 0;
        o.fillStyle = color;
        el.querySelectorAll("span").forEach(function (sp) {
          const r = sp.getBoundingClientRect();
          o.fillText(sp.textContent || "", r.left - OFF, r.top + asc);
        });
      }

      const hs = Math.min(18, Math.max(8, W * 0.008));
      paint(titleEl, hs, "rgba(0,0,0,1)");
      paint(subEl, Math.max(5, hs * 0.75), "rgba(0,0,0,0.5)");

      // the little dot, top right of the title
      const d = dotEl.getBoundingClientRect();
      o.shadowColor = "rgba(0,0,0,0.8)";
      o.shadowBlur = hs * 2;
      o.shadowOffsetX = OFF;
      o.fillStyle = "rgba(0,0,0,0.8)";
      o.beginPath();
      o.arc(
        d.left + d.width / 2 - OFF,
        d.top + d.height / 2,
        d.width / 2,
        0,
        7
      );
      o.fill();

      // blurred eye ring near the bottom (desktop only)
      if (W > 900) {
        const ex = W * 0.505 - OFF,
          ey = H * 0.87,
          R = W * 0.034;
        o.shadowColor = "rgba(0,0,0,0.85)";
        o.shadowBlur = hs * 2;
        o.strokeStyle = "rgba(0,0,0,0.85)";
        o.lineWidth = W * 0.013;
        o.beginPath();
        o.arc(ex, ey, R, 0, 7);
        o.stroke();
        o.fillStyle = "rgba(0,0,0,0.5)";
        o.beginPath();
        o.arc(ex, ey, W * 0.0045, 0, 7);
        o.fill();
      }

      const px = o.getImageData(0, 0, W, H).data;
      const s = Math.max(5, Math.min(9, W * 0.0042));
      const a = Math.PI / 4,
        cos = Math.cos(a),
        sin = Math.sin(a);
      const half = Math.hypot(W, H) / 2,
        cx = W / 2,
        cy = H / 2;

      activeDots = [];
      for (let u = -half; u < half; u += s) {
        for (let v = -half; v < half; v += s) {
          const x = cx + u * cos - v * sin,
            y = cy + u * sin + v * cos;
          if (x < 0 || y < 0 || x >= W || y >= H) continue;
          const dark = 1 - px[((y | 0) * W + (x | 0)) * 4] / 255;
          if (dark < 0.04) continue;
          const baseR = s * 0.62 * Math.sqrt(dark);
          activeDots.push({ x, y, baseR });
        }
      }
    }

    let rz: ReturnType<typeof setTimeout>;
    function onResize() {
      clearTimeout(rz);
      rz = setTimeout(computeHalftone, 120);
    }
    window.addEventListener("resize", onResize);
    (document.fonts && document.fonts.ready
      ? document.fonts.ready
      : Promise.resolve()
    ).then(computeHalftone);
    computeHalftone();

    /* ───────────── water-drop glass lens ───────────── */
    const vmin = Math.min(window.innerWidth, window.innerHeight);
    const MIN_R = Math.max(32, Math.min(52, vmin * 0.06));
    const MAX_R = Math.max(100, Math.min(160, vmin * 0.2));
    const IDLE_MS = 3000;

    const target = { x: window.innerWidth / 2, y: window.innerHeight * 0.42 };
    const pos = { x: target.x, y: target.y };
    let r = MIN_R,
      vr = 0,
      targetR = MAX_R,
      idleTimer: ReturnType<typeof setTimeout>,
      phase = 0,
      moveEnergy = 0;

    function wake() {
      targetR = MAX_R;
      clearTimeout(idleTimer);
      idleTimer = setTimeout(function () {
        targetR = MIN_R;
      }, IDLE_MS);
    }
    wake();

    const N = 120;
    function shape(
      cx: number,
      cy: number,
      rad: number,
      amp: number,
      ph: number
    ) {
      let d = "";
      for (let i = 0; i < N; i++) {
        const th = (i / N) * 6.28318;
        const k =
          1 +
          amp *
            (0.55 * Math.sin(3 * th + ph) +
              0.35 * Math.sin(5 * th - ph * 1.3) +
              0.1 * Math.sin(7 * th + ph * 0.7));
        d +=
          (i ? "L" : "M") +
          (cx + Math.cos(th) * rad * k).toFixed(1) +
          " " +
          (cy + Math.sin(th) * rad * k).toFixed(1);
      }
      return d + "Z";
    }

    let animId: number;
    let last = performance.now();

    function frame(t: number) {
      const dt = Math.min(0.033, (t - last) / 1000);
      last = t;

      const k = 1.6,
        c = 2.4;
      vr += (k * (targetR - r) - c * vr) * dt;
      r = Math.max(8, r + vr * dt);

      const px0 = pos.x,
        py0 = pos.y;
      const f = 1 - Math.pow(0.07, dt);
      pos.x += (target.x - pos.x) * f;
      pos.y += (target.y - pos.y) * f;
      const speed =
        Math.hypot(pos.x - px0, pos.y - py0) / Math.max(dt, 0.001);
      moveEnergy +=
        (Math.min(1, speed / 900) - moveEnergy) * Math.min(1, dt * 3);

      phase += dt * 0.9;
      const amp = Math.min(
        0.018,
        0.002 + (Math.abs(vr) / MAX_R) * 0.012 + moveEnergy * 0.008
      );
      const d = shape(pos.x, pos.y, r, amp, phase);

      if (sharp) sharp.style.clipPath = "path('" + d + "')";
      if (rimGlow) rimGlow.setAttribute("d", d);
      if (rimGlass) rimGlass.setAttribute("d", d);
      if (rimEdge) rimEdge.setAttribute("d", d);
      if (shadowPath) {
        shadowPath.setAttribute("d", d);
        shadowPath.setAttribute(
          "transform",
          "translate(0 " + (r * 0.08).toFixed(1) + ")"
        );
      }

      if (g) {
        g.setTransform(canvasDpr, 0, 0, canvasDpr, 0, 0);
        g.clearRect(0, 0, canvasW, canvasH);

        /* 1. Ambient moving dots across the hero section background */
        const time = t * 0.0012;
        for (let i = 0; i < ambientDots.length; i++) {
          const ad = ambientDots[i];
          ad.x += ad.vx * dt;
          ad.y += ad.vy * dt;

          if (ad.x < -10) ad.x = canvasW + 10;
          if (ad.x > canvasW + 10) ad.x = -10;
          if (ad.y < -10) ad.y = canvasH + 10;
          if (ad.y > canvasH + 10) ad.y = -10;

          const pulse = 1 + 0.25 * Math.sin(time * 1.4 + ad.phase);
          g.fillStyle = `rgba(11, 11, 11, ${ad.alpha.toFixed(3)})`;
          g.beginPath();
          g.arc(ad.x, ad.y, ad.r * pulse, 0, 6.2832);
          g.fill();
        }

        /* 2. Steady halftone dots for the typography & eye ring */
        if (activeDots.length > 0) {
          g.fillStyle = "#0b0b0b";
          g.beginPath();
          for (let i = 0; i < activeDots.length; i++) {
            const dot = activeDots[i];
            g.moveTo(dot.x + dot.baseR, dot.y);
            g.arc(dot.x, dot.y, dot.baseR, 0, 6.2832);
          }
          g.fill();
        }
      }

      animId = requestAnimationFrame(frame);
    }
    animId = requestAnimationFrame(frame);

    function move(e: PointerEvent) {
      target.x = e.clientX;
      target.y = e.clientY;
      wake();
    }

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", move);

    function onLeave() {
      clearTimeout(idleTimer);
      targetR = MIN_R;
      target.x = window.innerWidth / 2;
      target.y = window.innerHeight * 0.42;
    }
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(animId);
      clearTimeout(idleTimer);
      clearTimeout(rz);
    };
  }, []);

  return (
    <>
      <style jsx global>{`
        :root {
          --ink: #1a1a1a;
          color-scheme: light;
          box-sizing: border-box;
        }
        * {
          box-sizing: border-box;
        }
        html,
        body {
          height: 100%;
          margin: 0;
          background: #fff;
          overflow: hidden;
          font-family: "Inter", "Helvetica Neue", Arial, sans-serif;
        }
        .scene {
          position: absolute;
          inset: 0;
          cursor: none;
          touch-action: none;
        }
        #halftone,
        .fx {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          pointer-events: none;
        }

        /* crisp layer: only visible inside the lens */
        .sharp {
          position: absolute;
          inset: 0;
          background: #fff;
          color: var(--ink);
          pointer-events: none;
        }
        .wrap {
          position: absolute;
          left: 50%;
          top: 40%;
          transform: translate(-50%, -50%);
        }
        h1.title-heading {
          margin: 0;
          font-family: "Poppins", "Helvetica Neue", Arial, sans-serif;
          font-weight: 700;
          letter-spacing: -0.04em;
          line-height: 1;
          font-size: clamp(52px, 17vw, 330px);
          white-space: nowrap;
        }
        .dot {
          position: absolute;
          top: -0.1em;
          right: -0.2em;
          width: 0.26em;
          height: 0.26em;
          border-radius: 50%;
          background: var(--ink);
          font-size: clamp(52px, 17vw, 330px);
        }
        .sub {
          position: absolute;
          left: 50%;
          top: 56%;
          transform: translateX(-50%);
          width: min(64vw, 1100px);
          margin: 0;
          text-align: center;
          font-family: "Space Grotesk", "Helvetica Neue", Arial, sans-serif;
          font-weight: 500;
          font-size: clamp(13px, 1.25vw, 24px);
          letter-spacing: 0.08em;
          text-transform: uppercase;
          line-height: 1.5;
        }

        /* nav */
        nav.nav-bar {
          position: fixed;
          z-index: 10;
          top: 0;
          left: 0;
          right: 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: calc(
              clamp(14px, 1.5vw, 38px) + env(safe-area-inset-top, 0px)
            )
            clamp(16px, 2.3vw, 60px) 0;
          pointer-events: none;
        }
        nav.nav-bar > * {
          pointer-events: auto;
        }
        .brand {
          display: flex;
          align-items: center;
          gap: clamp(8px, 0.8vw, 18px);
          text-decoration: none;
          color: #000;
          font-weight: 600;
          font-size: clamp(18px, 1.3vw, 32px);
          letter-spacing: -0.01em;
        }
        .brand svg {
          width: clamp(28px, 2.2vw, 56px);
          height: auto;
        }
        .nav-actions {
          display: flex;
          align-items: center;
          gap: clamp(8px, 0.8vw, 14px);
        }
        .try-it {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #fff;
          color: #000;
          border: 1px solid rgba(0, 0, 0, 0.16);
          border-radius: 999px;
          cursor: pointer;
          text-decoration: none;
          font: 500 clamp(14px, 0.95vw, 22px) "Inter", Arial, sans-serif;
          padding: clamp(9px, 0.9vw, 21px) clamp(18px, 1.3vw, 34px);
          transition: background 0.18s ease, border-color 0.18s ease,
            transform 0.18s ease;
        }
        .try-it:hover {
          background: #f5f5f5;
          border-color: rgba(0, 0, 0, 0.35);
        }
        .try-it .arrow {
          display: inline-block;
          transition: transform 0.18s ease;
        }
        .try-it:hover .arrow {
          transform: translateX(3px);
        }
        .signup {
          background: #000;
          color: #fff;
          border: 0;
          border-radius: 999px;
          cursor: pointer;
          font: 500 clamp(14px, 0.95vw, 22px) "Inter", Arial, sans-serif;
          padding: clamp(10px, 0.95vw, 22px) clamp(20px, 1.4vw, 38px);
        }
        .signup:hover {
          background: #222;
        }

        /* description card */
        .card {
          position: fixed;
          z-index: 9;
          left: clamp(16px, 2.2vw, 56px);
          bottom: calc(
            clamp(16px, 6.5vh, 100px) + env(safe-area-inset-bottom, 0px)
          );
          width: min(32vw, 560px);
          min-width: 260px;
          max-width: calc(100vw - 32px);
          background: #fff;
          border: 1px solid rgba(0, 0, 0, 0.07);
          border-radius: clamp(16px, 1.1vw, 24px);
          box-shadow: 0 2px 20px rgba(0, 0, 0, 0.05);
          padding: clamp(14px, 1.1vw, 24px) clamp(16px, 1.3vw, 28px);
          margin: 0;
          font-size: clamp(12px, 0.78vw, 17px);
          line-height: 1.75;
          color: #555;
        }

        /* scroll hint badge */
        .scroll-badge {
          position: fixed;
          z-index: 9;
          right: clamp(16px, 2.2vw, 56px);
          bottom: calc(
            clamp(16px, 6.5vh, 100px) + env(safe-area-inset-bottom, 0px)
          );
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: clamp(11px, 0.72vw, 14px);
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #888;
          font-family: "Inter", Arial, sans-serif;
          font-weight: 500;
        }
        .scroll-badge::before {
          content: "";
          display: block;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #22c55e;
        }

        @media (max-width: 700px) {
          .card {
            width: calc(100vw - 32px);
            left: 16px;
            font-size: 12px;
            line-height: 1.6;
            padding: 12px 14px;
          }
          .sub {
            width: 86vw;
            top: 52%;
          }
          .wrap {
            top: 32%;
          }
          .scroll-badge {
            display: none;
          }
        }
      `}</style>

      <main className="scene" id="scene">
        <canvas id="halftone" ref={canvasRef}></canvas>

        {/* Drop shadow below the lens */}
        <svg className="fx" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id="shBlur" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="18" />
            </filter>
          </defs>
          <path
            id="shadowPath"
            ref={shadowPathRef}
            fill="rgba(0,0,0,0.18)"
            filter="url(#shBlur)"
          />
        </svg>

        {/* Crisp text revealed by clip-path lens */}
        <div className="sharp" id="sharp" ref={sharpRef}>
          <div className="wrap">
            <h1 id="title" ref={titleRef} className="title-heading">
              {Array.from(TITLE).map((c, i) => (
                <span key={i}>{c}</span>
              ))}
            </h1>
            <span className="dot" id="dot" ref={dotRef}></span>
          </div>
          <p className="sub" id="subtitle" ref={subRef}>
            {TAGLINE.split(" ").map((w, i) => (
              <span key={i}>{w} </span>
            ))}
          </p>
        </div>

        {/* Glass lens rim — glow + gradient edge */}
        <svg className="fx" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id="b1" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
            <filter id="b2" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.2" />
            </filter>
            <linearGradient id="rimG" x1="0.1" y1="0" x2="0.5" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="1" />
              <stop offset="0.4" stopColor="#fff" stopOpacity="0.7" />
              <stop offset="1" stopColor="#aaa" stopOpacity="0.25" />
            </linearGradient>
          </defs>
          {/* Soft outer glow */}
          <path
            id="rimGlow"
            ref={rimGlowRef}
            fill="none"
            stroke="#fff"
            strokeWidth="20"
            filter="url(#b1)"
            opacity="0.5"
          />
          {/* Glass gradient stroke */}
          <path
            id="rimGlass"
            ref={rimGlassRef}
            fill="none"
            stroke="url(#rimG)"
            strokeWidth="2"
            filter="url(#b2)"
          />
          {/* Thin dark edge */}
          <path
            id="rimEdge"
            ref={rimEdgeRef}
            fill="none"
            stroke="rgba(0,0,0,0.12)"
            strokeWidth="1"
            filter="url(#b2)"
          />
        </svg>
      </main>

      <nav className="nav-bar">
        <a className="brand" href="#">
          <svg
            viewBox="0 0 48 40"
            fill="none"
            stroke="#000"
            strokeWidth="4.2"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path
              d="M3 20 Q24 -4 45 20 Q24 44 3 20 Z"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <circle cx="24" cy="20" r="8" />
            <circle cx="24" cy="20" r="3" fill="#000" stroke="none" />
          </svg>
          <span>Ocunova</span>
        </a>
        <div className="nav-actions">
          <Link href="/try" className="try-it">
            <span>Try it</span>
            <span className="arrow" aria-hidden="true">
              &rarr;
            </span>
          </Link>
          <button className="signup" type="button">
            Sign up
          </button>
        </div>
      </nav>

      <p className="card" id="card">
        {CARD}
      </p>

      <div className="scroll-badge">AI Diagnostic Platform</div>
    </>
  );
}
