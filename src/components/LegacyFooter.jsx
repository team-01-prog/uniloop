// CSS CONNECTION MAP:
// src/styles/react-support.css:
//   .legacy-header-mount, .legacy-page-mount, .legacy-footer-mount, .legacy-toast-mount
// CSS: src/styles/sample.css styles the footer markup from src/legacy/footer.html (.site-footer,
// .footer-link and .footer-social).
import footerHtml from "../legacy/footer.html?raw";

// Render the footer markup supplied with the original sample website.
// REQUIREMENT: Part A — Function component (shared footer avoids repeated page markup).
export default function LegacyFooter() {
  return <div className="legacy-footer-mount" dangerouslySetInnerHTML={{
    __html: footerHtml
  }} />;
}