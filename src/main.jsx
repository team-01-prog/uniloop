// REQUIREMENT: Part A — Vite React entry point (mounts the function-component application).
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { legacyApiRequest } from "./services/api";
import "./styles/react-support.css";

// The preserved legacy pages use the same Axios API service and JWT header as React pages.
window.unicircleApiRequest = legacyApiRequest;

// React mounts the preserved sample website and provides the required app structure.
createRoot(document.getElementById("root")).render(<App />);
