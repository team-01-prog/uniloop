// CSS CONNECTION MAP:
// src/styles/react-support.css:
//   .legacy-header-mount, .legacy-page-mount, .legacy-footer-mount, .legacy-toast-mount
// CSS: src/styles/react-support.css keeps the legacy toast mount wrapper layout-neutral; toast
// content is supplied by src/legacy/toast.html.
import toastHtml from "../legacy/toast.html?raw";

// Render the toast container that the original sample script updates.
// REQUIREMENT: Part A — Function component (one shared toast container is reused across pages).
// REQUIREMENT: Part B — Feedback (the legacy script updates this shared status message).
export default function LegacyToast() {
  return <div className="legacy-toast-mount" dangerouslySetInnerHTML={{
    __html: toastHtml
  }} />;
}