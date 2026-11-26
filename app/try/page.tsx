"use client";

import { useRef, useState } from "react";
import { Navbar } from "../components/Navbar";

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
        badgeClass: "bg-red-50 text-red-700",
        dotClass: "bg-red-600",
      };
    case "no_refer":
      return {
        label: "No Refer (Low Risk)",
        description:
          "Model indicates no referable diabetic retinopathy at the selected operating threshold.",
        badgeClass: "bg-emerald-50 text-emerald-700",
        dotClass: "bg-emerald-600",
      };
    case "defer":
      return {
        label: "Defer (Retake / Review)",
        description:
          "Image quality checks flagged a blocking issue, so disease cannot be safely ruled out.",
        badgeClass: "bg-amber-50 text-amber-800",
        dotClass: "bg-amber-600",
      };
    default:
      return {
        label: decision,
        description: "Screening completed.",
        badgeClass: "bg-neutral-100 text-neutral-800",
        dotClass: "bg-neutral-600",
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
    <div className="min-h-screen bg-white text-[#111111] font-['Inter',sans-serif] selection:bg-black selection:text-white">
      {/* Top Navigation */}
      <Navbar mode="try" />

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 md:px-10 pt-12 pb-24 md:pt-16">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-neutral-500">
            DR-Early-Exit &middot; Model Inference
          </p>
          <h1 className="mt-3 font-['Space_Grotesk',sans-serif] text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-black">
            Retinal Screening
          </h1>
          <p className="mt-4 text-base text-neutral-600 leading-relaxed">
            Upload a retinal fundus image (PNG or JPEG) to run adaptive
            multi-exit inference and inspect the screening decision, exit stage,
            and computational cost.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Image Upload & Operating Point */}
          <section className="lg:col-span-6 space-y-6">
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
              className={`rounded-2xl transition cursor-pointer overflow-hidden ${
                previewUrl
                  ? "bg-black"
                  : isDragging
                  ? "bg-neutral-100"
                  : "bg-neutral-50 hover:bg-neutral-100/80"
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
                <div className="relative aspect-[4/3] w-full flex items-center justify-center bg-black">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Uploaded retinal scan preview"
                    className="w-full h-full object-contain"
                  />
                  <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-black">
                    Replace image
                  </span>
                </div>
              ) : (
                <div className="aspect-[4/3] w-full flex flex-col items-center justify-center px-6 text-center">
                  <p className="text-sm font-medium text-black">
                    Select or drop a retinal fundus image
                  </p>
                  <p className="mt-1.5 text-xs text-neutral-500">
                    PNG or JPEG, up to 10 MB
                  </p>
                </div>
              )}
            </div>

            {file && (
              <p className="text-xs text-neutral-500">
                Selected: <span className="text-black font-medium">{file.name}</span>
              </p>
            )}

            {/* Operating Point */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div>
                <div className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                  Operating Point
                </div>
                <div className="text-xs text-neutral-400 mt-0.5">
                  {alpha === "0.05"
                    ? "High sensitivity (default)"
                    : "Balanced early-exit"}
                </div>
              </div>

              <div className="inline-flex rounded-full bg-neutral-100 p-1">
                <button
                  type="button"
                  onClick={() => setAlpha("0.05")}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
                    alpha === "0.05"
                      ? "bg-black text-white"
                      : "text-neutral-600 hover:text-black"
                  }`}
                >
                  &alpha; = 0.05
                </button>
                <button
                  type="button"
                  onClick={() => setAlpha("0.1")}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
                    alpha === "0.1"
                      ? "bg-black text-white"
                      : "text-neutral-600 hover:text-black"
                  }`}
                >
                  &alpha; = 0.10
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handlePredict}
              disabled={!file || loading}
              className="w-full rounded-full bg-black text-white py-3.5 px-6 text-sm font-medium hover:bg-neutral-800 disabled:opacity-35 disabled:cursor-not-allowed transition cursor-pointer"
            >
              {loading ? "Running Inference..." : "Run Screening"}
            </button>
          </section>

          {/* Right: Prediction Output */}
          <section className="lg:col-span-6">
            {!result ? (
              <div className="rounded-2xl bg-neutral-50/70 p-8 md:p-10">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-neutral-400">
                  Inference Output
                </p>
                <h2 className="mt-3 font-['Space_Grotesk',sans-serif] text-xl font-medium text-black">
                  Awaiting retinal scan
                </h2>
                <p className="mt-2 text-sm text-neutral-500 leading-relaxed">
                  Once you upload an image and run screening, the model&apos;s
                  decision, calibrated probability, exit used, and GFLOPs
                  compute cost will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-8">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-neutral-500 mb-3">
                    Screening Decision
                  </p>
                  <div
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold ${meta?.badgeClass}`}
                  >
                    <span className={`w-2 h-2 rounded-full ${meta?.dotClass}`} />
                    {meta?.label}
                  </div>
                  <p className="mt-3 text-sm text-neutral-600 leading-relaxed">
                    {meta?.description}
                  </p>
                </div>

                {/* Probability Bar */}
                <div className="rounded-2xl bg-neutral-50 p-6">
                  <div className="flex items-baseline justify-between mb-3">
                    <span className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                      Calibrated DR Probability
                    </span>
                    <span className="text-3xl font-semibold font-['Space_Grotesk',sans-serif] text-black tabular-nums">
                      {(result.probability * 100).toFixed(2)}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-neutral-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-black transition-all duration-300"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(2, result.probability * 100)
                        )}%`,
                      }}
                    />
                  </div>
                  <div className="mt-2.5 flex justify-between text-xs text-neutral-500 tabular-nums">
                    <span>Raw score: {result.probability.toFixed(4)}</span>
                    <span>Threshold: {result.threshold.toFixed(4)}</span>
                  </div>
                </div>

                {/* Clean Key-Value Metrics Table */}
                <div className="overflow-hidden rounded-2xl bg-neutral-50/70">
                  <table className="w-full text-sm text-left">
                    <tbody>
                      <tr>
                        <td className="py-3.5 px-5 text-neutral-500">
                          Exit Used
                        </td>
                        <td className="py-3.5 px-5 text-right font-semibold text-black tabular-nums">
                          Exit {result.exit_used} of 3
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3.5 px-5 text-neutral-500">
                          Compute Cost
                        </td>
                        <td className="py-3.5 px-5 text-right font-semibold text-black tabular-nums">
                          {result.gflops_used.toFixed(4)} GFLOPs
                          {gflopsSavedPct > 0 && (
                            <span className="ml-2 text-xs font-medium text-emerald-700">
                              ({gflopsSavedPct}% saved)
                            </span>
                          )}
                        </td>
                      </tr>
                      {typeof result.latency_ms === "number" && (
                        <tr>
                          <td className="py-3.5 px-5 text-neutral-500">
                            Inference Latency
                          </td>
                          <td className="py-3.5 px-5 text-right font-semibold text-black tabular-nums">
                            {result.latency_ms} ms
                          </td>
                        </tr>
                      )}
                      <tr>
                        <td className="py-3.5 px-5 text-neutral-500">
                          Image Quality
                        </td>
                        <td className="py-3.5 px-5 text-right font-semibold text-black">
                          {result.quality?.ok ? "Passed" : "Flagged"}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {result.quality?.warnings &&
                  result.quality.warnings.length > 0 && (
                    <div className="rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-800 space-y-1">
                      <div className="font-semibold">Quality Warnings:</div>
                      {result.quality.warnings.map((w, i) => (
                        <div key={i}>&bull; {w}</div>
                      ))}
                    </div>
                  )}

                {result.model_version && (
                  <p className="text-xs text-neutral-400">
                    Model: {result.model_version} &middot; Research prototype,
                    not a medical device.
                  </p>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
