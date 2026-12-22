import { useState, useCallback } from "react";
import { Upload, RefreshCw, FlaskConical } from "lucide-react";
import { analyzeCultureImage, type CultureHealthReport } from "@/lib/healthAnalyzer";
import { assetPath } from "@/lib/storage";

const STATUS_STYLE = {
  healthy: {
    bar: "bg-[#163b22]",
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    text: "text-emerald-800",
  },
  nutrient_deficient: {
    bar: "bg-amber-700",
    badge: "bg-amber-100 text-amber-900 border-amber-200",
    text: "text-amber-800",
  },
  culture_crash: {
    bar: "bg-red-700",
    badge: "bg-red-100 text-red-800 border-red-200",
    text: "text-red-700",
  },
};

const COLOR_GUIDE = [
  { swatch: "bg-[#1d5432]", label: "Deep Emerald Green", status: "Healthy Culture", note: "Optimal chlorophyll-a & phycocyanin pigmentation" },
  { swatch: "bg-yellow-400", label: "Pale / Yellowish Green", status: "Nutrient Deficiency", note: "Often nitrogen depletion or light stress" },
  { swatch: "bg-slate-300", label: "Milky Grey / Cloudy White", status: "Culture Crash", note: "Possible cell lysis, contamination, or sparse culture" },
];

export default function CultureHealth() {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [report, setReport] = useState<CultureHealthReport | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  async function runAnalysis(dataUrl: string) {
    setImagePreview(dataUrl);
    setAnalyzing(true);
    setError("");
    setReport(null);
    try {
      const result = await analyzeCultureImage(dataUrl);
      setReport(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to analyze image.");
    } finally {
      setAnalyzing(false);
    }
  }

  function handleFile(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result;
      if (typeof dataUrl === "string") {
        void runAnalysis(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      handleFile(file);
    }
  }, []);

  function reset() {
    setImagePreview(null);
    setReport(null);
    setError("");
  }

  const style = report ? STATUS_STYLE[report.status] : null;

  return (
    <div className="space-y-5 max-w-4xl pb-10">
      <div className="border-b border-[#d6e0d8] pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4f8364]">
          Client-Side Colorimetry
        </p>
        <h1 className="font-serif-display text-3xl text-[#163b22]">Culture Health Classifier</h1>
        <p className="text-xs text-[#526358] mt-1">
          Upload a tank photo to run real in-browser RGB/HSL pigment screening (your image never leaves your device).
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          {error}
        </div>
      )}

      {!imagePreview && (
        <div className="card-surface overflow-hidden">
          <div className="section-bar">Upload Culture Sample Photo</div>
          <div className="p-5 space-y-4">
            <div
              onDrop={onDrop}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onClick={() => document.getElementById("mm-culture-file")?.click()}
              className={`rounded-xl border-2 border-dashed p-10 text-center cursor-pointer transition-colors ${
                dragging
                  ? "border-[#29663d] bg-[#e7f0ea]"
                  : "border-[#c6d4c9] bg-[#f6f8f5] hover:border-[#4f8364]"
              }`}
            >
              <Upload className="w-7 h-7 text-[#4f8364] mx-auto mb-2.5" />
              <p className="text-sm font-semibold text-[#163b22]">
                Drop a Spirulina tank photo here, or click to select
              </p>
              <p className="text-xs text-[#526358] mt-1">
                JPEG, PNG, or WEBP • Analyzed locally via HTML5 Canvas
              </p>
              <input
                id="mm-culture-file"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-[#526358]">
                No tank photo handy? Try scanning our actual prototype photo:
              </p>
              <button
                type="button"
                onClick={() => void runAnalysis(assetPath("images/prototype-tank.jpg"))}
                className="inline-flex items-center gap-2 rounded-lg border border-[#163b22] text-[#163b22] px-4 py-2 text-xs font-semibold hover:bg-[#e7f0ea] transition-colors"
              >
                <FlaskConical className="w-3.5 h-3.5" />
                Test on Prototype Tank Photo
              </button>
            </div>
          </div>
        </div>
      )}

      {imagePreview && analyzing && (
        <div className="card-surface p-10 text-center space-y-2">
          <div className="w-6 h-6 rounded-full border-2 border-[#163b22] border-t-transparent animate-spin mx-auto" />
          <p className="text-sm font-semibold text-[#163b22]">Analyzing central pigment matrix…</p>
        </div>
      )}

      {imagePreview && report && style && !analyzing && (
        <div className="space-y-5">
          <div className="card-surface overflow-hidden">
            <div className="section-bar flex items-center justify-between">
              <span>Submitted Sample</span>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-emerald-100 hover:text-white"
              >
                <RefreshCw className="w-3 h-3" />
                Test Another
              </button>
            </div>
            <div className="p-4 flex flex-col sm:flex-row gap-4 items-center">
              <img
                src={imagePreview}
                alt="Submitted Spirulina culture"
                className="w-full sm:w-56 h-52 object-cover rounded-lg border border-[#d6e0d8]"
              />
              <div className="space-y-2 text-xs text-[#526358]">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block w-8 h-8 rounded-md border border-[#c6d4c9]"
                    style={{
                      backgroundColor: `rgb(${report.avgRgb[0]}, ${report.avgRgb[1]}, ${report.avgRgb[2]})`,
                    }}
                  />
                  <div>
                    <p className="font-semibold text-[#163b22]">Sampled Average Colour</p>
                    <p className="font-mono-tech text-[11px]">
                      RGB({report.avgRgb.join(", ")})
                    </p>
                  </div>
                </div>
                <p>{report.colorProfile}</p>
              </div>
            </div>
          </div>

          <div className="card-surface overflow-hidden">
            <div className={`${style.bar} text-white px-4 py-2.5 flex items-center justify-between flex-wrap gap-2`}>
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">
                Screening Result — {report.label}
              </span>
              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${style.badge}`}>
                {report.confidence.toFixed(0)}% heuristic score
              </span>
            </div>
            <div className="p-5 space-y-4 text-xs sm:text-sm">
              <p className="text-[#17231b] leading-relaxed">{report.description}</p>
              <div className="border-t border-[#e5ece7] pt-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#526358] mb-2">
                  Recommended Next Checks
                </p>
                <ul className="space-y-1.5 text-xs text-[#17231b]">
                  {report.recommendations.map((rec, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="font-mono-tech text-[#4f8364] font-bold">
                        {String(i + 1).padStart(2, "0")}.
                      </span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reference Guide */}
      <div className="card-surface overflow-hidden">
        <div className="section-bar">Colour Reference Guide — Spirulina platensis</div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[#f6f8f5] border-b border-[#d6e0d8]">
                <th className="text-left px-4 py-2.5 uppercase tracking-[0.1em] text-[#526358]">
                  Colour Profile
                </th>
                <th className="text-left px-4 py-2.5 uppercase tracking-[0.1em] text-[#526358]">
                  Classification
                </th>
                <th className="text-left px-4 py-2.5 uppercase tracking-[0.1em] text-[#526358]">
                  Interpretation
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef3ef]">
              {COLOR_GUIDE.map((item) => (
                <tr key={item.label}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-7 h-5 rounded border border-[#c6d4c9] ${item.swatch}`} />
                      <span className="text-[#17231b] font-medium">{item.label}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#163b22]">{item.status}</td>
                  <td className="px-4 py-3 text-[#526358]">{item.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
