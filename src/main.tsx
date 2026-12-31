import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./themes/new-year.css";

if (import.meta.env.VITE_THEME === "new-year") {
  document.documentElement.dataset.theme = "new-year";
}

createRoot(document.getElementById("root")!).render(<App />);
