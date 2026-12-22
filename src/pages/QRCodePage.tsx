import { useState } from "react";
import { Download, Copy, Check, ExternalLink } from "lucide-react";
import { assetPath } from "@/lib/storage";

const LIVE_URL = "https://shwetamjohn.github.io/Mithra-Maram/";

export default function QRCodePage() {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(LIVE_URL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored
    }
  }

  return (
    <div className="space-y-5 max-w-3xl pb-10">
      <div className="border-b border-[#d6e0d8] pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4f8364]">
          Tank Sticker &amp; Sharing
        </p>
        <h1 className="font-serif-display text-3xl text-[#163b22]">Scan to Open MithraMaram</h1>
        <p className="text-xs text-[#526358] mt-1">
          Print this QR code and stick it right on the glass tank. Anyone who scans it lands directly on the web app.
        </p>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="section-bar">Official Website QR Code</div>
        <div className="p-6 sm:p-8 flex flex-col items-center text-center space-y-5">
          <div className="p-5 rounded-2xl bg-white border-2 border-[#163b22]/15 shadow-sm inline-flex flex-col items-center gap-3">
            <img
              src={assetPath("qrcode.png")}
              alt="QR code directing to MithraMaram website"
              className="w-60 h-60 sm:w-64 sm:h-64"
            />
            <div className="space-y-0.5">
              <p className="font-serif-display text-xl text-[#163b22]">MithraMaram</p>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#4f8364] font-semibold">
                Scan to Adopt This Tank
              </p>
            </div>
          </div>

          <div className="w-full max-w-md rounded-lg bg-[#f6f8f5] border border-[#d6e0d8] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
            <span className="font-mono-tech text-[#163b22] truncate">{LIVE_URL}</span>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1 rounded border border-[#c6d4c9] bg-white px-2.5 py-1 text-[11px] font-medium text-[#163b22] hover:bg-[#e7f0ea]"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
              <a
                href={LIVE_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center rounded border border-[#c6d4c9] bg-white p-1 text-[#163b22] hover:bg-[#e7f0ea]"
                aria-label="Open live link"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <a
              href={assetPath("qrcode.png")}
              download="mithramaram-qrcode.png"
              className="inline-flex items-center gap-2 rounded-lg bg-[#163b22] text-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] hover:bg-[#1f4f2f] transition-colors"
            >
              <Download className="w-4 h-4" />
              Download PNG (Print)
            </a>
            <a
              href={assetPath("qrcode.svg")}
              download="mithramaram-qrcode.svg"
              className="inline-flex items-center gap-2 rounded-lg border border-[#163b22] text-[#163b22] bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] hover:bg-[#e7f0ea] transition-colors"
            >
              <Download className="w-4 h-4" />
              Download SVG (Vector)
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
