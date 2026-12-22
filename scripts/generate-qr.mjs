import QRCode from "qrcode";
import fs from "node:fs";
import path from "node:path";

const TARGET_URL = "https://shwetamjohn.github.io/Mithra-Maram/";
const outDirs = ["docs", "public"];

for (const dir of outDirs) {
  fs.mkdirSync(dir, { recursive: true });
}

const svg = await QRCode.toString(TARGET_URL, {
  type: "svg",
  errorCorrectionLevel: "H",
  margin: 2,
  width: 512,
  color: {
    dark: "#163b22",
    light: "#ffffff",
  },
});

fs.writeFileSync(path.join("docs", "qrcode-mithramaram.svg"), svg);
fs.writeFileSync(path.join("public", "qrcode.svg"), svg);

await QRCode.toFile(path.join("docs", "qrcode-mithramaram.png"), TARGET_URL, {
  errorCorrectionLevel: "H",
  margin: 2,
  width: 800,
  color: {
    dark: "#163b22",
    light: "#ffffff",
  },
});

await QRCode.toFile(path.join("public", "qrcode.png"), TARGET_URL, {
  errorCorrectionLevel: "H",
  margin: 2,
  width: 800,
  color: {
    dark: "#163b22",
    light: "#ffffff",
  },
});

console.log(`Generated QR codes for ${TARGET_URL}`);
