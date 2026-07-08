import { useState, useCallback } from "react";
import { useAnalyzeCultureHealth } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";

type HealthStatus = "healthy" | "nutrient_deficient" | "culture_crash";

const STATUS_CONFIG = {
  healthy: {
    label: "Healthy Culture",
    headerBg: "bg-[#1b4d3e]",
    statusClass: "text-green-700",
    badgeBg: "bg-green-100 border-green-200 text-green-800",
    rowBg: "bg-green-50",
  },
  nutrient_deficient: {
    label: "Nutrient Deficiency",
    headerBg: "bg-amber-700",
    statusClass: "text-amber-700",
    badgeBg: "bg-amber-100 border-amber-200 text-amber-800",
    rowBg: "bg-amber-50",
  },
  culture_crash: {
    label: "Culture Crash",
    headerBg: "bg-red-700",
    statusClass: "text-red-700",
    badgeBg: "bg-red-100 border-red-200 text-red-800",
    rowBg: "bg-red-50",
  },
};

const COLOR_GUIDE = [
  { swatchClass: "bg-[#1b4d3e]", label: "Deep Emerald Green", status: "Healthy Culture — optimal pigmentation" },
  { swatchClass: "bg-yellow-400", label: "Pale / Yellowish Green", status: "Nutrient Deficiency — nitrogen depletion" },
  { swatchClass: "bg-slate-300", label: "Milky Grey / White", status: "Culture Crash — cell lysis or contamination" },
];

export default function CultureHealth() {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const analyze = useAnalyzeCultureHealth();

  function handleFile(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setImagePreview(dataUrl);
      analyze.mutate({ data: { imageDataUrl: dataUrl } });
    };
    reader.readAsDataURL(file);
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) handleFile(file);
  }, []);

  function handleReset() {
    setImagePreview(null);
    analyze.reset();
  }

  const result = analyze.data;
  const config = result ? STATUS_CONFIG[result.status] : null;

  return (
    <div className="p-5 space-y-5 max-w-3xl">
      {/* Page title */}
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-sm font-semibold tracking-[0.06em] text-foreground uppercase">
          Culture Health Classifier
        </h1>
        <p className="text-[10px] text-muted-foreground mt-0.5 tracking-wide">
          Upload a photograph of your culture column for spectral colour analysis and AI-assisted diagnosis.
        </p>
      </div>

      {/* Upload Area */}
      {!imagePreview && (
        <div className="border border-slate-200">
          <div className="inst-header">Submit Culture Sample Image</div>
          <div
            onDrop={onDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            className={`bg-white p-10 text-center cursor-pointer transition-colors border-2 border-dashed m-4 ${
              isDragging ? "border-primary bg-green-50" : "border-slate-300 hover:border-slate-400"
            }`}
            onClick={() => document.getElementById("file-input")?.click()}
          >
            <p className="text-xs font-medium text-foreground tracking-wide">Drop culture photograph here or click to select</p>
            <p className="text-[10px] text-muted-foreground mt-2">Supports JPEG, PNG, WEBP — photograph column against neutral background for accuracy</p>
            <input
              id="file-input"
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
            />
          </div>
        </div>
      )}

      {/* Scanning */}
      {imagePreview && analyze.isPending && (
        <div className="border border-slate-200">
          <div className="inst-header flex items-center gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-blue-300 animate-pulse" />
            Spectral Analysis In Progress
          </div>
          <div className="bg-white">
            <div className="relative">
              <img src={imagePreview} alt="Uploaded" className="w-full max-h-52 object-cover" />
              <div className="absolute inset-0 bg-white/80 flex flex-col items-center justify-center gap-2">
                <p className="text-xs font-semibold text-foreground tracking-wider uppercase">Analysing Colour Matrix...</p>
                <p className="text-[10px] text-muted-foreground">Evaluating pigmentation, density, and culture viability</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Image + Result */}
      {imagePreview && result && config && !analyze.isPending && (
        <>
          <div className="border border-slate-200">
            <div className="inst-header">Submitted Sample</div>
            <div className="bg-white relative">
              <img src={imagePreview} alt="Analyzed" className="w-full max-h-48 object-cover" />
              <div className="p-3 border-t border-slate-100 flex justify-between items-center">
                <span className="text-[10px] text-muted-foreground">Analysis complete</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleReset}
                  className="rounded-none text-[10px] tracking-wider uppercase h-7 border-slate-300"
                >
                  Submit New Sample
                </Button>
              </div>
            </div>
          </div>

          <div className="border border-slate-200">
            <div className={`${config.headerBg} px-4 py-2 flex items-center justify-between`}>
              <span className="text-[10px] tracking-[0.18em] uppercase text-white font-medium">
                Diagnostic Result — {result.label}
              </span>
              <span className={`text-[9px] tracking-wider uppercase font-medium px-2 py-0.5 border ${config.badgeBg}`}>
                {result.confidence.toFixed(0)}% confidence
              </span>
            </div>
            <div className="bg-white">
              <table className="w-full text-xs">
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="px-4 py-2.5 text-muted-foreground font-medium w-40">Classification</td>
                    <td className={`px-4 py-2.5 font-semibold ${config.statusClass}`}>{result.label}</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 text-muted-foreground font-medium">Colour Profile</td>
                    <td className="px-4 py-2.5 text-foreground">{result.colorProfile}</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 text-muted-foreground font-medium align-top">Assessment</td>
                    <td className="px-4 py-2.5 text-foreground leading-relaxed">{result.description}</td>
                  </tr>
                </tbody>
              </table>
              <div className="border-t border-slate-200 px-4 py-3">
                <p className="text-[10px] tracking-[0.14em] uppercase text-muted-foreground font-medium mb-2">
                  Recommended Corrective Actions
                </p>
                <ul className="space-y-1.5">
                  {result.recommendations.map((rec, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-foreground">
                      <span className="text-muted-foreground font-mono flex-shrink-0">{String(i + 1).padStart(2, "0")}.</span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Reference Guide */}
      {!result && !analyze.isPending && (
        <div className="border border-slate-200">
          <div className="inst-header">Colour Reference Guide — Spirulina Platensis</div>
          <div className="bg-white">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-4 py-2 text-[10px] tracking-[0.12em] uppercase text-muted-foreground font-medium">Colour Profile</th>
                  <th className="text-left px-4 py-2 text-[10px] tracking-[0.12em] uppercase text-muted-foreground font-medium">Classification</th>
                  <th className="text-left px-4 py-2 text-[10px] tracking-[0.12em] uppercase text-muted-foreground font-medium">Interpretation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {COLOR_GUIDE.map((item) => (
                  <tr key={item.label}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className={`h-5 w-8 ${item.swatchClass} border border-slate-200 flex-shrink-0`} />
                        <span className="text-muted-foreground">{item.label}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-foreground">{item.status.split("—")[0].trim()}</td>
                    <td className="px-4 py-3 text-muted-foreground">{item.status.split("—")[1]?.trim()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
