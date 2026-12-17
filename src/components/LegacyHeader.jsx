// CSS CONNECTION MAP:
// src/styles/react-support.css:
//   .legacy-header-mount, .legacy-page-mount, .legacy-footer-mount, .legacy-toast-mount,
//     .skip-to-content, .skip-to-content:focus
// CSS: src/styles/sample.css styles the header markup from src/legacy/header.html;
// src/styles/react-support.css styles .skip-to-content.
import headerHtml from "../legacy/header.html?raw";

// Render the supplied header markup; public/legacy.js fills its navigation and authentication area.
// REQUIREMENT: Part A — Function component (reusable shared navigation header).
// REQUIREMENT: Part B — Accessibility (skip link moves keyboard users to main content).
export default function LegacyHeader() {
  return <>
      {/* Let keyboard users skip the repeated header and move directly to the page content. */}
      <a className="skip-to-content" href="#main-content">Skip to main content</a>
      <div className="legacy-header-mount" dangerouslySetInnerHTML={{
      __html: headerHtml
    }} />
    </>;
}