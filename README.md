# HypoShield — Predict. Alert. Protect.

**Smart Hypoglycaemia Prediction and Injury Protection System**  
Concept project by **Tamanna Prakash** · **MANAK-INSPIRE 2026–27**

> **Live Preview:** https://studio-tessera.github.io/Hypoglycaemia-supervisor/  
> *(Concept prototype for exhibition and education — not a tested or approved medical device.)*

## Overview

HypoShield is a calm, accessible healthcare-technology showcase designed so exhibition judges, teachers, and families can understand the concept within 30 seconds:

1. **Hero** — Name, tagline (*Predict. Alert. Protect.*), one-line summary, body-placement SVG diagram, and **Try the demo** button.
2. **Problem** — What hypoglycaemia is, key glucose thresholds (`70 mg/dL` alert, `54 mg/dL` emergency), warning signs, and why sudden falls are dangerous.
3. **How It Works** — Interactive 5-step flow: **Monitor → Analyse → Alert → Contact caregiver → Protect**.
4. **Components** — Interactive cards for **Wristband**, **Smart Insole**, **Microcontroller**, **GSM & GPS**, and **Airbag Belt**.
5. **Interactive Demo** — Sliders for glucose, heart rate, sweat level, and balance stability with **Normal**, **Early alert**, and **Emergency** states, vibrating wristband animation, sample caregiver SMS with dummy location, and waist airbag inflation animation (labeled *Simulation with illustrative values*).
6. **Innovation** — Honest comparison between standard CGMs and HypoShield (noting that some CGMs already send caregiver alerts, so the key addition is balance sensing and hip fall protection).
7. **First Aid** — Clear guidance for awake (15 g fast-acting sugar, recheck after 15 minutes) and unconscious/cannot-swallow emergencies (nothing by mouth, call **112**, use glucagon if available and someone knows how).
8. **Limitations & Future Scope** — Real-world engineering limits and proposed extensions (including head & shoulder airbags).
9. **About** — Project attribution to **Tamanna Prakash, MANAK-INSPIRE 2026–27**.

## Important Accuracy Notes
- **Concept only:** Not a tested, certified, or approved medical device.
- **Wristband:** Receives readings wirelessly from a body-worn CGM sensor — it does **not** measure glucose through the skin.
- **Airbag belt:** The waist airbag protects the **hips**. Head and shoulder airbags are shown as a **proposed extension**.

## Tech Stack
- **Next.js 16 (App Router)** + **TypeScript** + **Vanilla CSS** + **lucide-react**
- Deployed automatically to **GitHub Pages** via `.github/workflows/pages.yml`
- Existing backend/Supabase migrations and API routes are retained in the repository for optional full-stack deployment on Vercel or a Node.js host (see `.env.example` and `supabase/migrations/`).

## Local Development

```bash
npm install
npm run dev
```

## Verification

```bash
npm run typecheck
npm test
npm run lint
npm run build
```
