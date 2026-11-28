# Aditya AI Portfolio — Stage 1

A responsive React portfolio UI with a light blue visual style and an animated JARVIS-inspired assistant preview. Stage 1 is frontend-only: the assistant's suggestions are a UI preview and do not call an LLM yet.

## Requirements
- Node.js 20.19+ or 22.12+ recommended for current Vite releases
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Build for production

```bash
npm run build
npm run preview
```

## Personalize before publishing
Edit `src/data/portfolio.js` and replace the example email, GitHub, LinkedIn and resume URL. Put your resume at `public/resume.pdf` after creating the `public` folder. Check every project description and link to ensure it accurately describes implemented work.

## What's included
- Responsive navigation and sections for About, Skills, Projects, Workflow and Contact
- Light theme with blue accents
- Animated CSS assistant avatar
- Chat input and suggested-question UI preview
- Reduced-motion support and accessible labels

## Next stage
Connect the UI to a FastAPI backend. Then add local LLM inference, approved portfolio tools, retrieval over project notes, and voice input/output. Do not expose a local model server directly to the public internet.
