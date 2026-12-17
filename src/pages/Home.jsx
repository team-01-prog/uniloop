import html from "../legacy/pages/home.html?raw";
import LegacyPage from "../components/LegacyPage";

// Load the original Home markup and mount it through the shared LegacyPage component.
// REQUIREMENT: Part A — Function component (Home is a reusable React page component).
// REQUIREMENT: Part B — Consistency and responsive content are supplied by the shared legacy page styles.
export default function Home() {
  return <LegacyPage pageName="home" html={html} />;
}
