import "./index.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import OfflineBoundary from "./components/UI/OfflineBoundary";
import { startDiagnosticReporter } from "./services/diagnosticReporter";

startDiagnosticReporter();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <OfflineBoundary>
      <App />
    </OfflineBoundary>
  </StrictMode>,
);

