# MithraMaram

**Grow Air. Grow Protein. Watch It Happen On Your Phone.**

*Mithra* (friend) + *Maram* (tree) — a living *Spirulina platensis* system in a home-sized tank paired with a web app that lets anyone scan a QR code, adopt a tank like a virtual tree, and follow its growth, CO₂ capture potential, and protein output.

> **Live Website:** https://shwetamjohn.github.io/Mithra-Maram/  
> **Repository:** https://github.com/shwetamjohn/Mithra-Maram

---

## Team — M & M

- **Reya S**
- **Shweta Mary John**
- **Pravin S M**
- **Pauline Rose V**

---

## Scan to Open the Website

Print this QR code and stick it directly on the physical tank. Scanning it opens the MithraMaram web app immediately with no installation required.

<p align="center">
  <img src="docs/qrcode-mithramaram.png" alt="QR Code directing to the MithraMaram website" width="240" />
  <br />
  <sub>Directs to <a href="https://shwetamjohn.github.io/Mithra-Maram/">https://shwetamjohn.github.io/Mithra-Maram/</a> · Vector version: <a href="docs/qrcode-mithramaram.svg">docs/qrcode-mithramaram.svg</a></sub>
</p>

---

## Our Prototype Tank

This is **our actual built prototype** — a photo of the tank we built ourselves by hand-scaling a Spirulina culture in an ordinary aquarium tank:

<p align="center">
  <img src="docs/images/prototype-tank.jpg" alt="MithraMaram built prototype tank (front view)" width="360" />
  &nbsp;&nbsp;
  <img src="docs/images/prototype-tank-closeup.png" alt="MithraMaram built prototype tank aeration close-up" width="290" />
</p>

<p align="center">
  <sub><strong>Left:</strong> Front view of our built prototype — an ordinary Ocean Pearl aquarium tank holding green <em>Spirulina platensis</em> culture with an external air pump and tubing. <strong>Right:</strong> Close-up of aeration bubbling keeping the culture circulated in ordinary room air.</sub>
</p>

---

## Hardware Concept

People spend most of their day indoors — in hostels, homes, classrooms, and small offices — with little visibility into the air they breathe, while high-quality protein remains expensive for many households. **MithraMaram** combines low-cost indoor cultivation hardware with an easy QR-based companion web app:

- **Home-Sized Vessel (30–40 L):** Started from **500 mL of mother culture** and hand-scaled into an ordinary, accessible aquarium tank (**30–40 L**) without any expensive specialized photobioreactor hardware.
- **No Direct Sunlight Required:** Designed to sit indoors on a windowsill, hostel common room, classroom corner, or kitchen counter with an **LED light** and continuous **airlift aeration**.
- **Growth Medium — Zarrouk’s Medium:** Uses the standard published formulation:
  - Sodium bicarbonate (carbon source & alkaline buffer)
  - Sodium chloride (ionic balance)
  - Urea (nitrogen source)
  - Magnesium sulphate
  - Potassium sulphate
  - Phosphoric acid–ferrous sulphate mix (phosphorus & trace iron)
- **Operating Conditions:** Runs on **ordinary room air (~0.04% CO₂)** rather than pressurized CO₂ cylinders, keeping the prototype simple and safe indoors.
- **Honest Status Today:** One hand-scaled functional prototype tank + one working "Adopt-a-Tank" companion web app. **No live hardware sensors are attached yet** — telemetry shown in the web app is a clearly labeled biological simulation.
- **Next 30-Day Hardware Milestone:** Install a low-cost NDIR CO₂ sensor (**MH-Z19B, ~₹1,500–2,500**) inside a sealed test chamber, measure baseline CO₂ ppm, run the tank, measure again, and record one honest, repeatable measured drop.

---

## Science, Research & Real-World Precedent

- **Dual Output Biology:** *Spirulina* absorbs CO₂, releases O₂, and yields roughly **60–70% protein by dry weight**.
- **Tree Comparison:** A mature tree fixes roughly **~21 kg CO₂/year** and requires several square meters of canopy over years; *Spirulina* performs the same core chemistry densely inside liquid.
- **NASA Precedent:** NASA investigated *Spirulina* for oxygen production, CO₂ reduction, and primary food in bioregenerative life-support systems for long-duration Moon and Mars missions.
- **Pilot Benchmark:** A published **250 L pilot plant** using *Spirulina platensis* with Zarrouk’s medium achieved **796–950 mg/L/day** biomass productivity and **542–1,075 mg carbon/L/day** carbon fixation under **CO₂-enriched lab conditions (10% CO₂)**. Because our prototype uses ordinary room air (~0.04% CO₂), real-world rates will be lower and verified during the 30-day pilot.
- **Industrial Scale Precedent:**
  - **Parry Nutraceuticals** began commercial *Spirulina* production in **Tamil Nadu in 1996**.
  - **Hainan Island, China** hosts some of the world’s largest *Spirulina* farms.
  - Large **605 m² raceway ponds** have cultivated *Spirulina* using purified CO₂ from coal chemical flue gas.
  - Our enclosed tank trades lower cost-per-liter for something that fits indoors in one room: *one tank won't offset a building, but a thousand tanks in a thousand homes is a different conversation.*

### UN SDG Alignment

| SDG | Focus |
| --- | --- |
| **SDG 13** | Climate Action — indoor biological CO₂ fixation awareness |
| **SDG 3** | Good Health & Well-being — indoor air visibility & nutrition |
| **SDG 2** | Zero Hunger — high-protein (~60–70% dry weight) organism |
| **SDG 12** | Responsible Consumption — decentralized, home-scale cultivation |

---

## Web App Features

The new web app is a fast, static React + TypeScript + Vite + Tailwind CSS site (zero database/backend required — persists locally in your browser and deploys directly to GitHub Pages):

1. **Overview & Adopt-a-Tank:** Project story, real prototype tank gallery, interactive virtual tank adoption, mature tree progress tracker, hardware concept, Zarrouk’s medium breakdown, and team credits.
2. **40 L Reactor Digital Twin:** Real-time simulated biomass density, total biomass, pH monitoring (with >10.5 alert), cumulative CO₂/O₂ graph, LED brightness & airlift pump flow sliders.
3. **Culture Health Classifier:** Upload a photo (or test directly on our prototype photo) for **real in-browser HTML5 Canvas RGB/HSL pigment screening** — healthy emerald green, pale/yellowish nutrient deficiency, or cloudy/milky crash warning.
4. **Daily Eco-Impact Log:** Natural-language calculator estimating CO₂ saved from everyday transit, recycling, plant-based meals, and energy habits, plus a local leaderboard.
5. **Algae Whisperer:** Telemetry-aware consultation chat answering questions on reactor health, pH buffering, Zarrouk’s medium, harvest timing, and the MH-Z19B sensor roadmap.
6. **Harvest Register:** Live yield estimator (dry weight recovery, 65% protein midpoint, 15% phycocyanin, calories, indicative value) and harvest history log.
7. **Distributed Tank Scaler:** Planning calculator for Home Kitchens, Hostel Common Rooms, Classrooms, Small Offices, and Campus Wings.
8. **Tank QR Code Page:** View, copy the link, and download printable PNG/SVG QR codes directing visitors straight to the website.

---

## Local Development

```bash
npm install
npm run dev
```

To regenerate the QR code files (`docs/` and `public/`):

```bash
npm run generate:qr
```

To type-check and build for production:

```bash
npm run build
```

---

## GitHub Pages Deployment

A GitHub Actions workflow is included at `.github/workflows/deploy.yml`.

1. Push this repository to `https://github.com/shwetamjohn/Mithra-Maram` on the `main` branch.
2. In GitHub → **Settings** → **Pages**, set **Source** to **GitHub Actions**.
3. Every push to `main` automatically builds and publishes the live site at:  
   **https://shwetamjohn.github.io/Mithra-Maram/**
