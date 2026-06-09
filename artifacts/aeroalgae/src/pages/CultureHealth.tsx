import { useState, useCallback } from "react";
import { useAnalyzeCultureHealth } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Camera, ScanLine, CheckCircle, AlertTriangle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type HealthStatus = "healthy" | "nutrient_deficient" | "culture_crash";

const STATUS_CONFIG = {
  healthy: {
    color: "text-emerald-400",
    border: "border-emerald-500/30",
    bg: "bg-emerald-950/30",
    icon: CheckCircle,
    iconClass: "text-emerald-400",
    badge: "border-emerald-500/40 text-emerald-400",
  },
  nutrient_deficient: {
    color: "text-amber-400",
    border: "border-amber-500/30",
    bg: "bg-amber-950/30",
    icon: AlertTriangle,
    iconClass: "text-amber-400",
    badge: "border-amber-500/40 text-amber-400",
  },
  culture_crash: {
    color: "text-red-400",
    border: "border-red-500/30",
    bg: "bg-red-950/30",
    icon: XCircle,
    iconClass: "text-red-400",
    badge: "border-red-500/40 text-red-400",
  },
};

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

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function handleReset() {
    setImagePreview(null);
    analyze.reset();
  }

  const result = analyze.data;
  const config = result ? STATUS_CONFIG[result.status] : null;

  return (
    <div className="p-4 space-y-5 max-w-2xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-foreground tracking-tight flex items-center gap-2">
          <Camera className="h-5 w-5 text-cyan-400" />
          Culture Health Classifier
        </h1>
        <p className="text-xs text-muted-foreground mt-1">Upload a photo of your algae water column for AI diagnosis</p>
      </div>

      {/* Upload Zone */}
      {!imagePreview && (
        <div
          onDrop={onDrop}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          className={`border-2 border-dashed rounded-2xl p-10 text-center transition-colors cursor-pointer ${isDragging ? "border-cyan-400 bg-cyan-950/20" : "border-border hover:border-cyan-500/40 hover:bg-muted/30"}`}
          onClick={() => document.getElementById("file-input")?.click()}
        >
          <motion.div
            animate={{ y: isDragging ? -4 : 0 }}
            className="flex flex-col items-center gap-3"
          >
            <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center">
              <Upload className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Drop your algae photo here</p>
              <p className="text-xs text-muted-foreground mt-1">or tap to take a photo on mobile</p>
            </div>
            <p className="text-xs text-muted-foreground">Supports JPG, PNG, WEBP</p>
          </motion.div>
          <input
            id="file-input"
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleInputChange}
          />
        </div>
      )}

      {/* Scanning Overlay */}
      <AnimatePresence>
        {imagePreview && analyze.isPending && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative rounded-2xl overflow-hidden border border-border"
          >
            <img src={imagePreview} alt="Uploaded" className="w-full max-h-64 object-cover" />
            <div className="absolute inset-0 bg-background/70 flex flex-col items-center justify-center gap-3">
              <motion.div
                animate={{ y: ["0%", "100%", "0%"] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-0 left-0 right-0 h-0.5 bg-cyan-400 opacity-80"
              />
              <ScanLine className="h-8 w-8 text-cyan-400" />
              <div className="text-center">
                <p className="text-sm font-medium text-cyan-400">AI Scanning Image Spectrum...</p>
                <p className="text-xs text-muted-foreground mt-1">Analyzing color matrix and culture density</p>
              </div>
              <div className="flex gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <motion.div
                    key={i}
                    className="h-1 w-8 bg-cyan-400/30 rounded-full overflow-hidden"
                  >
                    <motion.div
                      className="h-full bg-cyan-400 rounded-full"
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 0.5, delay: i * 0.4, repeat: Infinity, repeatType: "loop" }}
                    />
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Image preview (after scan) */}
      {imagePreview && !analyze.isPending && result && (
        <div className="relative rounded-2xl overflow-hidden border border-border">
          <img src={imagePreview} alt="Analyzed" className="w-full max-h-48 object-cover" />
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background to-transparent p-3">
            <Button variant="outline" size="sm" onClick={handleReset} className="text-xs h-7">
              Analyze New Photo
            </Button>
          </div>
        </div>
      )}

      {/* Result Card */}
      <AnimatePresence>
        {result && config && !analyze.isPending && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`border rounded-2xl p-5 space-y-4 ${config.border} ${config.bg}`}
          >
            <div className="flex items-start gap-3">
              <div className={`mt-0.5 ${config.iconClass}`}>
                {<config.icon className="h-6 w-6" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`font-bold text-sm ${config.color}`}>{result.label}</span>
                  <Badge variant="outline" className={`text-xs ${config.badge}`}>
                    {result.confidence.toFixed(0)}% confidence
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{result.colorProfile}</p>
              </div>
            </div>

            <p className="text-sm text-foreground leading-relaxed">{result.description}</p>

            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Recommended Actions</p>
              <ul className="space-y-1.5">
                {result.recommendations.map((rec, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-start gap-2 text-sm"
                  >
                    <span className={`mt-1 h-1.5 w-1.5 rounded-full flex-shrink-0 ${config.iconClass} bg-current`} />
                    <span className="text-foreground">{rec}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reference Guide */}
      {!result && !analyze.isPending && (
        <div className="bg-card border border-card-border rounded-xl p-4 space-y-3">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Color Reference Guide</p>
          <div className="space-y-3">
            {[
              { color: "bg-emerald-600", label: "Deep Emerald Green", status: "Healthy Culture" },
              { color: "bg-yellow-500/70", label: "Pale/Yellowish Green", status: "Nutrient Deficient" },
              { color: "bg-zinc-400/50", label: "Milky Gray/White", status: "Culture Crash" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                <div className={`h-8 w-8 rounded-lg ${item.color} flex-shrink-0`} />
                <div>
                  <p className="text-sm text-foreground font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
