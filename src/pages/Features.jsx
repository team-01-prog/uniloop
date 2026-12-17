import html from "../legacy/pages/features.html?raw";
import LegacyPage from "../components/LegacyPage";

// Part A - React: reuse the shared LegacyPage component for the Features page.
// Part B - Usability: feature cards keep consistent spacing, readable descriptions and clear navigation links.
// REQUIREMENT: Part A — Function component and reusable page composition.
// REQUIREMENT: Part B — Consistency (uses the shared page template and site-wide theme).
export default function Features() {
  return <LegacyPage pageName="features" html={html} />;
}
