export type HealthStatus = "healthy" | "nutrient_deficient" | "culture_crash";

export interface CultureHealthReport {
  status: HealthStatus;
  label: string;
  confidence: number;
  colorProfile: string;
  avgRgb: [number, number, number];
  hue: number;
  saturation: number;
  lightness: number;
  description: string;
  recommendations: string[];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return [h * 360, s * 100, l * 100];
}

export function analyzeCultureImage(dataUrl: string): Promise<CultureHealthReport> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const size = 120;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas context unavailable"));
        return;
      }

      // Draw central 60% crop to focus on the culture column rather than room background
      const sx = img.width * 0.2;
      const sy = img.height * 0.2;
      const sw = img.width * 0.6;
      const sh = img.height * 0.6;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);

      const pixels = ctx.getImageData(0, 0, size, size).data;
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      const count = size * size;

      for (let i = 0; i < pixels.length; i += 4) {
        rSum += pixels[i];
        gSum += pixels[i + 1];
        bSum += pixels[i + 2];
      }

      const avgR = Math.round(rSum / count);
      const avgG = Math.round(gSum / count);
      const avgB = Math.round(bSum / count);
      const [hue, sat, light] = rgbToHsl(avgR, avgG, avgB);

      const greenDominance = avgG - (avgR + avgB) / 2;

      if (sat < 14 || light > 82 || (light < 16 && greenDominance < 8)) {
        resolve({
          status: "culture_crash",
          label: "Possible Culture Crash / Low Density",
          confidence: Math.min(94, Math.max(66, 92 - sat * 1.4)),
          colorProfile: `Low-chroma / neutral tone (H ${hue.toFixed(0)}°, S ${sat.toFixed(0)}%, L ${light.toFixed(0)}%)`,
          avgRgb: [avgR, avgG, avgB],
          hue,
          saturation: sat,
          lightness: light,
          description:
            "The sampled center of the photo lacks strong chlorophyll pigmentation. In Spirulina tanks, milky grey, cloudy white, or flat pale tones can indicate cell lysis, contamination, or very sparse density.",
          recommendations: [
            "Inspect the tank smell — a sharp rotten odor signals cell crash and requires restarting with fresh Zarrouk's medium.",
            "Check pH (should sit around 9.2–10.5) and confirm the air pump is actively bubbling without dead zones.",
            "Re-take the photo against a plain white backing with the LED light off to eliminate wall glare.",
          ],
        });
        return;
      }

      if (hue < 88 || (hue >= 88 && hue <= 102 && light > 58) || greenDominance < 12) {
        resolve({
          status: "nutrient_deficient",
          label: "Nutrient Deficiency / Pale Green",
          confidence: Math.min(91, Math.max(64, 72 + Math.abs(95 - hue) * 0.4)),
          colorProfile: `Yellowish / light green shift (H ${hue.toFixed(0)}°, S ${sat.toFixed(0)}%, L ${light.toFixed(0)}%)`,
          avgRgb: [avgR, avgG, avgB],
          hue,
          saturation: sat,
          lightness: light,
          description:
            "Colorimetry shows a shift toward yellow-green or pale olive, commonly linked to nitrogen depletion (urea / nitrate exhaustion), excess direct heat/light, or aging Zarrouk's medium.",
          recommendations: [
            "Top up Zarrouk's medium nutrients — especially nitrogen (urea), magnesium sulphate, and the phosphoric acid–ferrous sulphate trace mix.",
            "Lower LED intensity temporarily (e.g., 55–70%) if photo-bleaching is suspected.",
            "Check mixing circulation so settled filaments receive uniform CO₂ and light.",
          ],
        });
        return;
      }

      resolve({
        status: "healthy",
        label: "Healthy Culture",
        confidence: Math.min(96, Math.max(74, 76 + greenDominance * 0.45)),
        colorProfile: `Deep emerald / blue-green pigment (H ${hue.toFixed(0)}°, S ${sat.toFixed(0)}%, L ${light.toFixed(0)}%)`,
        avgRgb: [avgR, avgG, avgB],
        hue,
        saturation: sat,
        lightness: light,
        description:
          "Strong emerald-to-blue-green reflectance indicates active chlorophyll-a and phycocyanin pigmentation typical of a healthy Spirulina platensis culture.",
        recommendations: [
          "Maintain steady airlift aeration and keep the tank within the 9.2–10.5 pH buffer window.",
          "Continue scheduled photoperiod illumination and monitor water evaporation.",
          "Note: this is an optical color screening tool — confirm quantitative CO₂ drawdown once the MH-Z19B NDIR sensor is installed.",
        ],
      });
    };
    img.onerror = () => reject(new Error("Could not load image for analysis."));
    img.src = dataUrl;
  });
}
