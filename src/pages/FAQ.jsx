import html from "../legacy/pages/faq.html?raw";
import LegacyPage from "../components/LegacyPage";

// Load the original FAQ markup and mount it through the shared LegacyPage component.
// REQUIREMENT: Part A — Function component for the FAQ page.
// REQUIREMENT: Part B — Consistent page layout and readable content styling.
export default function FAQ() {
  return <LegacyPage pageName="faq" html={html} />;
}
