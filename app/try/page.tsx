"use client";

import Link from "next/link";
import { useRef, useState } from "react";

interface PredictionResult {
  decision: "refer" | "no_refer" | "defer" | string;
  model_decision?: string;
  probability: number;
  threshold: number;
  alpha: number;
  exit_used: number;
  gflops_used: number;
  quality?: {
    ok: boolean;
    warnings: string[];
  };
  latency_ms?: number;
  model_version?: string;
}

const FULL_GFLOPS = 1.164553216;

function decisionMeta(decision: string) {
  switch (decision) {
    case "refer":
      return {
        label: "Refer (DR Detected)",
        description:
          "Model indicates referable diabetic retinopathy risk. Recommend clinical ophthalmology review.",
        badgeClass: "bg-red-50 text-red-700 border-red-200",
        dotClass: "bg-red-500",
      };
    case "no_refer":
      return {
        label: "No Refer (Low Risk)",
        description:
          "Model indicates no referable diabetic retinopathy at the selected operating threshold.",
        badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
        dotClass: "bg-emerald-500",
      };
    case "defer":
      return {
        label: "Defer (Retake / Review)",
        description:
          "Image quality checks flagged a blocking issue, so disease cannot be safely ruled out.",
        badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
        dotClass: "bg-amber-500",
      };
    default:
      return {
        label: decision,
        description: "Screening completed.",
        badgeClass: "bg-neutral-100 text-neutral-800 border-neutral-200",
        dotClass: "bg-neutral-500",
      };
  }
}

export default function TryPage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [alpha, setAlpha] = useState<"0.05" | "0.1">("0.05");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  function handleSelectedFile(selected: File | null) {
    if (!selected) return;
    if (!["image/png", "image/jpeg"].includes(selected.type)) {
      setError("Only PNG or JPEG retinal images are supported.");
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
    setResult(null);
    setError(null);
  }

  async function handlePredict() {
    if (!file) {
      setError("Please upload a retinal fundus image first.");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch(`/api/predict?alpha=${alpha}`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.detail || "Prediction failed.");
      }
      setResult(data as PredictionResult);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not run prediction."
      );
    } finally {
      setLoading(false);
    }
  }

  const meta = result ? decisionMeta(result.decision) : null;
  const gflopsSavedPct = result
    ? Math.max(0, Math.round((1 - result.gflops_used / FULL_GFLOPS) * 100))
    : 0;

  return (
    <div className="min-h-screen bg-white text-[#1a1a1a] font-['Inter',sans-serif]">
      {/* Top Nav */}
      <header className="w-full border-b border-black/5 px-6 md:px-12 py-5 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-3 text-black no-underline font-semibold text-xl tracking-tight"
        >
          <svg
            viewBox="0 0 48 40"
            fill="none"
            stroke="#000"
            strokeWidth="4.2"
            strokeLinejoin="round"
            className="w-8 h-auto"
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
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="rounded-full border border-black/15 px-5 py-2.5 text-sm font-medium text-black hover:bg-black/5 transition"
          >
            &larr; Back to Home
          </Link>
          <button
            type="button"
            className="rounded-full bg-black text-white px-5 py-2.5 text-sm font-medium hover:bg-neutral-800 transition cursor-pointer"
          >
            Sign up
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-12 md:py-16">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-black/10 px-3.5 py-1 text-xs font-medium uppercase tracking-wider text-neutral-600 mb-4">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Multi-Exit Retinal Screening
          </div>
          <h1 className="font-['Poppins',sans-serif] text-3xl md:text-5xl font-bold tracking-tight text-black">
            Try Diabetic Retinopathy Screening
          </h1>
          <p className="mt-3 text-neutral-600 max-w-2xl text-base leading-relaxed">
            Upload a retinal fundus image (PNG or JPEG) to run our 3-exit
            EfficientNet-B0 early-exit model and inspect the prediction,
            confidence, exit stage, and compute usage.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Left: Upload & Controls */}
          <section className="rounded-3xl border border-black/10 bg-white p-6 md:p-8 shadow-sm">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleSelectedFile(e.dataTransfer.files?.[0] || null);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`relative rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition ${
                isDragging
                  ? "border-black bg-neutral-50"
                  : "border-black/15 hover:border-black/35 bg-neutral-50/50"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={(e) =>
                  handleSelectedFile(e.target.files?.[0] || null)
                }
              />

              {previewUrl ? (
                <div className="space-y-4">
                  <div className="relative mx-auto w-full max-w-xs aspect-square overflow-hidden rounded-2xl bg-black">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewUrl}
                      alt="Uploaded retinal scan preview"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="text-xs text-neutral-500">
                    {file?.name} &middot; Click or drop another image to replace
                  </div>
                </div>
              ) : (
                <div className="py-12 space-y-3">
                  <div className="mx-auto w-12 h-12 rounded-full bg-black text-white flex items-center justify-center text-xl">
                    +
                  </div>
                  <p className="text-sm font-medium text-black">
                    Drop a retinal image here, or click to browse
                  </p>
                  <p className="text-xs text-neutral-500">
                    Supports PNG or JPEG up to 10 MB
                  </p>
                </div>
              )}
            </div>

            {/* Alpha / Operating Point */}
            <div className="mt-6">
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-2">
                Operating Point (Alpha)
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setAlpha("0.05")}
                  className={`rounded-xl border px-4 py-3 text-left text-sm transition cursor-pointer ${
                    alpha === "0.05"
                      ? "border-black bg-black text-white"
                      : "border-black/15 bg-white text-black hover:bg-neutral-50"
                  }`}
                >
                  <div className="font-semibold">α = 0.05</div>
                  <div
                    className={`text-xs mt-0.5 ${
                      alpha === "0.05" ? "text-neutral-300" : "text-neutral-500"
                    }`}
                  >
                    High sensitivity (default)
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setAlpha("0.1")}
                  className={`rounded-xl border px-4 py-3 text-left text-sm transition cursor-pointer ${
                    alpha === "0.1"
                      ? "border-black bg-black text-white"
                      : "border-black/15 bg-white text-black hover:bg-neutral-50"
                  }`}
                >
                  <div className="font-semibold">α = 0.10</div>
                  <div
                    className={`text-xs mt-0.5 ${
                      alpha === "0.1" ? "text-neutral-300" : "text-neutral-500"
                    }`}
                  >
                    Balanced early-exit
                  </div>
                </button>
              </div>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handlePredict}
              disabled={!file || loading}
              className="mt-6 w-full rounded-full bg-black text-white py-3.5 px-6 text-sm font-medium hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              {loading ? "Running Model Inference..." : "Run Screening"}
            </button>
          </section>

          {/* Right: Prediction Output */}
          <section className="rounded-3xl border border-black/10 bg-white p-6 md:p-8 shadow-sm min-h-[420px] flex flex-col justify-between">
            {!result ? (
              <div className="my-auto text-center py-12 space-y-3">
                <div className="mx-auto w-12 h-12 rounded-full border border-black/10 flex items-center justify-center text-neutral-400 text-lg">
                  &rarr;
                </div>
                <h2 className="text-base font-semibold text-black">
                  Prediction Output
                </h2>
                <p className="text-sm text-neutral-500 max-w-xs mx-auto">
                  Upload a retinal fundus image and click{" "}
                  <span className="font-medium text-black">Run Screening</span>{" "}
                  to view the model&apos;s decision, probability, and early-exit
                  metrics.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-2">
                    Screening Decision
                  </div>
                  <div
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold ${meta?.badgeClass}`}
                  >
                    <span className={`w-2 h-2 rounded-full ${meta?.dotClass}`} />
                    {meta?.label}
                  </div>
                  <p className="mt-3 text-sm text-neutral-600 leading-relaxed">
                    {meta?.description}
                  </p>
                </div>

                {/* Probability vs Threshold */}
                <div className="rounded-2xl bg-neutral-50 p-4 border border-black/5">
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                      DR Probability
                    </span>
                    <span className="text-2xl font-bold font-['Poppins',sans-serif] text-black">
                      {(result.probability * 100).toFixed(2)}%
                    </span>
                  </div>
                  <div className="relative h-2.5 w-full rounded-full bg-neutral-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-black transition-all duration-300"
                      style={{
                        width: `${Math.min(100, Math.max(2, result.probability * 100))}%`,
                      }}
                    />
                  </div>
                  <div className="mt-2 flex justify-between text-xs text-neutral-500">
                    <span>Raw score: {result.probability.toFixed(4)}</span>
                    <span>Threshold: {result.threshold.toFixed(4)}</span>
                  </div>
                </div>

                {/* Early Exit & Compute Metrics */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-black/8 p-4">
                    <div className="text-xs text-neutral-500">Exit Used</div>
                    <div className="mt-1 text-xl font-bold text-black">
                      Exit {result.exit_used}{" "}
                      <span className="text-sm font-normal text-neutral-500">
                        / 3
                      </span>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-black/8 p-4">
                    <div className="text-xs text-neutral-500">GFLOPs Used</div>
                    <div className="mt-1 text-xl font-bold text-black">
                      {result.gflops_used.toFixed(4)}
                    </div>
                    {gflopsSavedPct > 0 && (
                      <div className="text-xs text-emerald-600 font-medium mt-0.5">
                        {gflopsSavedPct}% compute saved
                      </div>
                    )}
                  </div>
                  {typeof result.latency_ms === "number" && (
                    <div className="rounded-2xl border border-black/8 p-4">
                      <div className="text-xs text-neutral-500">Latency</div>
                      <div className="mt-1 text-lg font-semibold text-black">
                        {result.latency_ms} ms
                      </div>
                    </div>
                  )}
                  <div className="rounded-2xl border border-black/8 p-4">
                    <div className="text-xs text-neutral-500">Image Quality</div>
                    <div className="mt-1 text-lg font-semibold text-black">
                      {result.quality?.ok ? "Passed" : "Flagged"}
                    </div>
                  </div>
                </div>

                {result.quality?.warnings &&
                  result.quality.warnings.length > 0 && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 space-y-1">
                      <div className="font-semibold">Quality Warnings:</div>
                      {result.quality.warnings.map((w, i) => (
                        <div key={i}>&bull; {w}</div>
                      ))}
                    </div>
                  )}

                {result.model_version && (
                  <div className="text-[11px] text-neutral-400 pt-2 border-t border-black/5">
                    Model: {result.model_version} &middot; Research prototype,
                    not a medical device.
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
