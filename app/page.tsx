import Link from "next/link";
import { Navbar } from "./components/Navbar";
import { Reveal } from "./components/Reveal";
import { TypewriterQuote } from "./components/TypewriterQuote";

const STEPS = [
  {
    num: "Step 1",
    title: "Image Input",
    desc: "Upload a retinal fundus image in a supported image format.",
  },
  {
    num: "Step 2",
    title: "Image Preprocessing",
    desc: "The image passes through the model's configured preprocessing pipeline and is prepared at the required input resolution.",
  },
  {
    num: "Step 3",
    title: "Adaptive Feature Extraction",
    desc: "The EfficientNet-B0 backbone extracts visual features through multiple stages.",
  },
  {
    num: "Step 4",
    title: "Multi-Exit Prediction",
    desc: "Intermediate classification heads evaluate predictions at different network depths. The adaptive routing policy determines whether inference can stop early or should continue.",
  },
  {
    num: "Step 5",
    title: "Calibrated Decision",
    desc: "The model produces a refer or no-refer screening decision using its calibrated probability and selected operating threshold.",
  },
  {
    num: "Step 6",
    title: "Result Presentation",
    desc: "The application presents the screening decision and relevant inference information.",
  },
];

const APTOS_METRICS = [
  { metric: "Sensitivity", result: "92.07%" },
  { metric: "Specificity", result: "95.05%" },
  { metric: "False Negative Rate", result: "7.93%" },
  { metric: "AUROC", result: "0.9796" },
  { metric: "ECE", result: "0.0286" },
];

const EXIT_COSTS = [
  { exit: "Exit 1", gflops: "0.392" },
  { exit: "Exit 2", gflops: "0.796" },
  { exit: "Exit 3", gflops: "1.165" },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-[#111111] font-['Inter',sans-serif] selection:bg-black selection:text-white scroll-smooth">
      {/* Top Navigation */}
      <Navbar mode="home" />

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 md:px-10 pt-20 pb-28 md:pt-28 md:pb-36">
        <Reveal>
          <div className="max-w-4xl">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 mb-6">
              DR-Early-Exit &middot; Adaptive Retinal Screening
            </p>

            <h1 className="font-['Poppins',sans-serif] text-6xl sm:text-7xl md:text-[7.5rem] font-bold tracking-[-0.04em] leading-[0.95] text-black">
              ocunova
            </h1>

            <h2 className="mt-8 font-['Space_Grotesk',sans-serif] text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight leading-snug text-[#1a1a1a]">
              Intelligent Diabetic Retinopathy Screening Through Adaptive
              Multi-Exit Deep Learning
            </h2>

            <p className="mt-6 text-base sm:text-lg text-neutral-600 leading-relaxed max-w-2xl">
              A research-driven approach to retinal image screening that
              balances predictive performance, computational efficiency, and
              safety-aware decision-making.
            </p>
            <p className="mt-3 text-base text-neutral-500 leading-relaxed max-w-2xl">
              Analyze retinal fundus images using an adaptive deep learning
              architecture designed to identify referable diabetic retinopathy
              while controlling computational cost.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/try"
                className="inline-flex items-center gap-2.5 rounded-full bg-black text-white px-7 py-3.5 text-sm font-medium hover:bg-neutral-800 transition"
              >
                <span>Start Screening</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
              <a
                href="#research"
                className="inline-flex items-center rounded-full border border-black/15 bg-white text-black px-7 py-3.5 text-sm font-medium hover:border-black/40 hover:bg-neutral-50 transition"
              >
                Explore Our Research
              </a>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Main Content Sections */}
      <main id="research" className="max-w-6xl mx-auto px-6 md:px-10">
        {/* Editorial Quote Section */}
        <section className="py-10 md:py-14 max-w-5xl mx-auto text-center">
          <TypewriterQuote
            text="Early detection matters. Diabetic Retinopathy can cause preventable vision loss, yet traditional models process every scan through the entire network. DR-Early-Exit adapts — deciding at intermediate exits when confident."
            speedMs={20}
          />
        </section>

        {/* 02 — Our Approach (Full-Width 3-Column Typographic Layout) */}
        <Reveal>
          <section className="py-16 md:py-24">
            <div className="max-w-2xl">
              
              <h2 className="mt-3 font-['Space_Grotesk',sans-serif] text-2xl md:text-4xl font-medium tracking-tight text-black">
                More Than Just Image Classification
              </h2>
              <p className="mt-4 text-base text-neutral-600 leading-relaxed">
                DR-Early-Exit is built around three research objectives:
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
              <Reveal delayMs={0}>
                <div>
                  <span className="text-xs font-medium text-neutral-400 tabular-nums">
                    01
                  </span>
                  <h3 className="mt-2 text-lg font-semibold text-black">
                    Reliable Screening
                  </h3>
                  <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
                    Identify referable diabetic retinopathy using retinal fundus
                    images.
                  </p>
                </div>
              </Reveal>

              <Reveal delayMs={80}>
                <div>
                  <span className="text-xs font-medium text-neutral-400 tabular-nums">
                    02
                  </span>
                  <h3 className="mt-2 text-lg font-semibold text-black">
                    Adaptive Computation
                  </h3>
                  <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
                    Allow confident predictions at intermediate exits to reduce
                    unnecessary computation.
                  </p>
                </div>
              </Reveal>

              <Reveal delayMs={160}>
                <div>
                  <span className="text-xs font-medium text-neutral-400 tabular-nums">
                    03
                  </span>
                  <h3 className="mt-2 text-lg font-semibold text-black">
                    Safety-Aware Decisions
                  </h3>
                  <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
                    Use calibration and an operating-point selection strategy to
                    manage false-negative risk.
                  </p>
                </div>
              </Reveal>
            </div>

            <div className="mt-12 inline-flex flex-wrap items-center gap-x-6 gap-y-2 rounded-full bg-neutral-50 px-5 py-2.5 text-sm text-neutral-600">
              <span className="font-medium text-black">
                Binary classification objective:
              </span>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-neutral-400" />
                <strong className="font-medium text-black">
                  Grades 0&ndash;1:
                </strong>{" "}
                No Refer
              </span>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-black" />
                <strong className="font-medium text-black">
                  Grades 2&ndash;4:
                </strong>{" "}
                Refer
              </span>
            </div>
          </section>
        </Reveal>

        {/* 03 — How It Works */}
        <Reveal>
          <section className="py-16 md:py-24 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
            <div className="md:col-span-4">
              
              <h2 className="mt-3 font-['Space_Grotesk',sans-serif] text-2xl md:text-3xl font-medium tracking-tight text-black">
                From Retinal Image to Screening Decision
              </h2>
            </div>
            <div className="md:col-span-8 max-w-2xl">
              <ol className="space-y-7">
                {STEPS.map((s, idx) => (
                  <li key={s.num}>
                    <Reveal delayMs={idx * 60}>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 sm:gap-4">
                        <span className="text-xs font-medium uppercase tracking-wider text-neutral-400 pt-1">
                          {s.num}
                        </span>
                        <div className="sm:col-span-3">
                          <h3 className="text-base font-semibold text-black">
                            {s.title}
                          </h3>
                          <p className="mt-1.5 text-sm text-neutral-600 leading-relaxed">
                            {s.desc}
                          </p>
                        </div>
                      </div>
                    </Reveal>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </Reveal>

       <Reveal>
 <section>
            {/* White Band with Black Technology Logos */}
            <div className="mt-14 bg-white rounded-2xl shadow-[0_2px_24px_rgba(0,0,0,0.05)] px-6 py-7 md:px-10 md:py-8">
              <div className="flex flex-wrap items-center justify-between gap-6 md:gap-8">
                {/* Python */}
                <div className="flex items-center gap-2.5 text-black">
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-6 h-6 shrink-0"
                    aria-hidden="true"
                  >
                    <path d="M11.914 0C5.82 0 6.2 2.656 6.2 2.656l.007 2.752h5.814v.826H3.9S0 5.789 0 11.969c0 6.18 3.403 5.96 3.403 5.96h2.03v-2.867s-.109-3.402 3.35-3.402h5.766s3.24.052 3.24-3.131V3.185S18.28 0 11.914 0zM8.708 1.84c.58 0 1.05.47 1.05 1.05s-.47 1.05-1.05 1.05-1.05-.47-1.05-1.05.47-1.05 1.05-1.05z" />
                    <path d="M12.086 24c6.094 0 5.714-2.656 5.714-2.656l-.007-2.752h-5.814v-.826H20.1S24 18.211 24 12.031c0-6.18-3.403-5.96-3.403-5.96h-2.03v2.867s.109 3.402-3.35 3.402H9.451s-3.24-.052-3.24 3.131v5.344S5.72 24 12.086 24zm3.206-1.84c-.58 0-1.05-.47-1.05-1.05s.47-1.05 1.05-1.05 1.05.47 1.05 1.05-.47 1.05-1.05 1.05z" />
                  </svg>
                  <span className="text-sm font-semibold tracking-tight">
                    Python
                  </span>
                </div>

                {/* PyTorch */}
                <div className="flex items-center gap-2.5 text-black">
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-6 h-6 shrink-0"
                    aria-hidden="true"
                  >
                    <path d="M12.005 0L4.952 7.053a9.865 9.865 0 000 14.022 9.866 9.866 0 0014.022 0c3.87-3.87 3.87-10.152 0-14.022l-1.766 1.766a7.37 7.37 0 010 10.49 7.37 7.37 0 01-10.49 0 7.37 7.37 0 010-10.49L12.005 3.53l1.766 1.766V0h-1.766zm4.274 3.896a1.372 1.372 0 100 2.744 1.372 1.372 0 000-2.744z" />
                  </svg>
                  <span className="text-sm font-semibold tracking-tight">
                    PyTorch
                  </span>
                </div>

                {/* EfficientNet-B0 */}
                <div className="flex items-center gap-2.5 text-black">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-6 h-6 shrink-0"
                    aria-hidden="true"
                  >
                    <circle cx="5" cy="6" r="2" fill="currentColor" />
                    <circle cx="5" cy="12" r="2" fill="currentColor" />
                    <circle cx="5" cy="18" r="2" fill="currentColor" />
                    <circle cx="12" cy="8" r="2" fill="currentColor" />
                    <circle cx="12" cy="16" r="2" fill="currentColor" />
                    <circle cx="19" cy="12" r="2" fill="currentColor" />
                    <path d="M7 6l3 2M7 12l3-4M7 12l3 4M7 18l3-2M14 8l3 4M14 16l3-4" />
                  </svg>
                  <span className="text-sm font-semibold tracking-tight">
                    EfficientNet-B0
                  </span>
                </div>

                {/* OpenCV */}
                <div className="flex items-center gap-2.5 text-black">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.2"
                    className="w-6 h-6 shrink-0"
                    aria-hidden="true"
                  >
                    <path d="M12 3a4.5 4.5 0 104.24 6" strokeLinecap="round" />
                    <path d="M6.5 13.5a4.5 4.5 0 104.5 4.5" strokeLinecap="round" />
                    <path d="M17.5 13.5a4.5 4.5 0 10-4.5 4.5" strokeLinecap="round" />
                  </svg>
                  <span className="text-sm font-semibold tracking-tight">
                    OpenCV
                  </span>
                </div>

                {/* FastAPI */}
                <div className="flex items-center gap-2.5 text-black">
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-6 h-6 shrink-0"
                    aria-hidden="true"
                  >
                    <path d="M12 0C5.375 0 0 5.375 0 12s5.375 12 12 12 12-5.375 12-12S18.625 0 12 0zm-.624 21.62v-7.528H7.19L13.203 2.38v7.528h4.029L11.376 21.62z" />
                  </svg>
                  <span className="text-sm font-semibold tracking-tight">
                    FastAPI
                  </span>
                </div>

                {/* Next.js */}
                <div className="flex items-center gap-2.5 text-black">
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-6 h-6 shrink-0"
                    aria-hidden="true"
                  >
                    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12c2.176 0 4.216-.581 5.975-1.595L9.148 9.81v6.94H7.65V7.25h1.688l9.948 14.139A11.96 11.96 0 0024 12c0-6.627-5.373-12-12-12zm3.75 7.25h1.5v7.934l-1.5-2.14V7.25z" />
                  </svg>
                  <span className="text-sm font-semibold tracking-tight">
                    Next.js
                  </span>
                </div>
              </div>
            </div>
          </section>
        </Reveal>

        {/* 05 — Research & Evaluation */}
        <Reveal>
          <section className="py-16 md:py-24 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
            <div className="md:col-span-4">
              
              <h2 className="mt-3 font-['Space_Grotesk',sans-serif] text-2xl md:text-3xl font-medium tracking-tight text-black">
                Evaluating More Than Accuracy
              </h2>
            </div>
            <div className="md:col-span-8 space-y-8 max-w-2xl">
              <p className="text-base text-neutral-600 leading-relaxed">
                A screening model must be evaluated beyond its overall
                classification accuracy. Our research considers:
              </p>

              <ul className="space-y-2.5 text-sm text-neutral-600 leading-relaxed">
                <li>
                  <strong className="font-semibold text-black">
                    Sensitivity:
                  </strong>{" "}
                  Ability to identify referable cases.
                </li>
                <li>
                  <strong className="font-semibold text-black">
                    False Negative Rate (FNR):
                  </strong>{" "}
                  Proportion of referable cases incorrectly classified as
                  non-referable.
                </li>
                <li>
                  <strong className="font-semibold text-black">
                    Specificity:
                  </strong>{" "}
                  Ability to identify non-referable cases.
                </li>
                <li>
                  <strong className="font-semibold text-black">AUROC:</strong>{" "}
                  Overall discrimination between the two classes.
                </li>
                <li>
                  <strong className="font-semibold text-black">
                    Expected Calibration Error (ECE):
                  </strong>{" "}
                  How closely predicted probabilities align with observed
                  outcomes.
                </li>
                <li>
                  <strong className="font-semibold text-black">
                    Computational Cost:
                  </strong>{" "}
                  Computation required at different network exits.
                </li>
              </ul>

              <div className="pt-2">
                <div className="flex items-baseline justify-between mb-3">
                  <h3 className="text-base font-semibold text-black">
                    APTOS 2019 Evaluation
                  </h3>
                  <span className="text-xs font-medium text-neutral-500">
                    Operating point: Alpha = 0.05
                  </span>
                </div>
                <p className="text-sm text-neutral-500 mb-4">
                  Recorded evaluation results for the deployed model&apos;s
                  original APTOS 2019 evaluation:
                </p>

                <div className="overflow-hidden rounded-xl bg-neutral-50/70">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-neutral-100/80 text-xs uppercase tracking-wider text-neutral-500">
                      <tr>
                        <th className="py-3 px-4 font-medium">Metric</th>
                        <th className="py-3 px-4 font-medium text-right">
                          Result
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {APTOS_METRICS.map((row) => (
                        <tr key={row.metric}>
                          <td className="py-3 px-4 text-neutral-700">
                            {row.metric}
                          </td>
                          <td className="py-3 px-4 text-right font-semibold text-black tabular-nums">
                            {row.result}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p className="mt-3 text-xs text-neutral-500 leading-relaxed">
                  These are dataset-specific research results, not guaranteed
                  performance on new clinical populations or external datasets.
                </p>
              </div>
            </div>
          </section>
        </Reveal>

        {/* 06 — Computational Efficiency */}
        <Reveal>
          <section className="py-16 md:py-24 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
            <div className="md:col-span-4">
              
              <h2 className="mt-3 font-['Space_Grotesk',sans-serif] text-2xl md:text-3xl font-medium tracking-tight text-black">
                Adaptive Inference Instead of Fixed Computation
              </h2>
            </div>
            <div className="md:col-span-8 space-y-6 max-w-2xl">
              <p className="text-base text-neutral-600 leading-relaxed">
                Different images may require different amounts of computation.
                DR-Early-Exit uses intermediate exits to explore whether
                confident predictions can be made without executing the complete
                backbone.
              </p>
              <p className="text-sm text-neutral-600">
                The deployed model has the following recorded computational
                costs:
              </p>

              <div className="overflow-hidden rounded-xl bg-neutral-50/70">
                <table className="w-full text-sm text-left">
                  <thead className="bg-neutral-100/80 text-xs uppercase tracking-wider text-neutral-500">
                    <tr>
                      <th className="py-3 px-4 font-medium">Exit</th>
                      <th className="py-3 px-4 font-medium text-right">
                        Approximate GFLOPs
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {EXIT_COSTS.map((row) => (
                      <tr key={row.exit}>
                        <td className="py-3 px-4 text-neutral-700">
                          {row.exit}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-black tabular-nums">
                          {row.gflops}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="text-xs text-neutral-500">
                The actual exit used depends on the adaptive routing policy and
                input image.
              </p>
            </div>
          </section>
        </Reveal>

        {/* 07 — Built for Research, Designed for Transparency */}
        <Reveal>
          <section className="py-16 md:py-24 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
            <div className="md:col-span-4">
              
              <h2 className="mt-3 font-['Space_Grotesk',sans-serif] text-2xl md:text-3xl font-medium tracking-tight text-black">
                Understanding Every Prediction
              </h2>
            </div>
            <div className="md:col-span-8 space-y-6 max-w-2xl">
              <p className="text-base text-neutral-600 leading-relaxed">
                The platform is designed to expose useful inference information,
                including:
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-6 text-sm text-neutral-700">
                <li className="flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-black" />
                  Screening decision
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-black" />
                  Predicted probability
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-black" />
                  Decision threshold
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-black" />
                  Exit used
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-black" />
                  Computational cost
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-black" />
                  Inference latency
                </li>
                <li className="flex items-center gap-2.5 sm:col-span-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-black" />
                  Image quality warnings, where applicable
                </li>
              </ul>
              <p className="text-sm text-neutral-500 leading-relaxed">
                This makes the system more interpretable as a research workflow
                than a simple black-box classifier.
              </p>
            </div>
          </section>
        </Reveal>

        {/* 08 — Explore DR-Early-Exit */}
        <Reveal>
          <section className="py-20 md:py-28 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
            <div className="max-w-xl">
              
              <h2 className="mt-3 font-['Space_Grotesk',sans-serif] text-3xl md:text-4xl font-medium tracking-tight text-black">
                Experience Adaptive Retinal Screening
              </h2>
              <p className="mt-3 text-base text-neutral-600 leading-relaxed">
                Upload a retinal fundus image and explore how a multi-exit deep
                learning model processes it.
              </p>
            </div>
            <div>
              <Link
                href="/try"
                className="inline-flex items-center gap-2.5 rounded-full bg-black text-white px-8 py-4 text-sm font-medium hover:bg-neutral-800 transition"
              >
                <span>Start Screening</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </section>
        </Reveal>
      </main>

      {/* Research Disclaimer Footer */}
      <footer className="bg-neutral-50/70">
        <Reveal>
          <div className="max-w-6xl mx-auto px-6 md:px-10 py-14">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500 mb-3">
              Research Disclaimer
            </h3>
            <p className="text-xs text-neutral-500 leading-relaxed max-w-3xl">
              DR-Early-Exit is an experimental research prototype trained on the
              APTOS 2019 dataset. It has not been established as a clinically
              validated diagnostic system or medical device. Predictions are
              intended for research and demonstration purposes only and must not
              replace examination, diagnosis, or advice from a qualified
              eye-care professional.
            </p>
          </div>
        </Reveal>
      </footer>
    </div>
  );
}
