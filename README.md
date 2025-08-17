# Periodic Playground — React + Vite + Tailwind (Starter)

Cartoon‑themed, mobile‑first starter so you can paste your interactive app code and ship fast.

## ⚡ Quickstart
```bash
npm i
npm run dev
```

Open http://localhost:5173

## 🔧 Paste your code
1. Open **src/App.jsx** in VS Code.
2. Paste the full component from the canvas.
3. If your component is `export default function Check()`, either:
   - Rename to `export default function App()` **(recommended)**, or
   - Edit **src/main.jsx** to import `Check` and render `<Check />`.
4. Tailwind is pre-configured. No extra libraries needed.

## 🧰 Stack
- **Vite** for dev/build
- **React 18**
- **TailwindCSS** (with PostCSS + Autoprefixer)

## 📁 Structure
```
periodic-playground-starter/
├─ index.html
├─ package.json
├─ postcss.config.js
├─ tailwind.config.js
├─ vite.config.js
└─ src/
   ├─ main.jsx
   ├─ App.jsx   ← paste your code here
   └─ index.css
```

## 🧪 Tips
- VS Code extensions: Tailwind CSS IntelliSense, ESLint, Prettier.
- If classes don't apply, ensure `content` in `tailwind.config.js` matches paths.
- Build for production: `npm run build` then `npm run preview`.
