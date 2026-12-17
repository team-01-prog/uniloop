import html from "../legacy/pages/roadmaps.html?raw";
import LegacyPage from "../components/LegacyPage";

// Load the original Skill Roadmaps markup and mount it through the shared LegacyPage component.
// REQUIREMENT: Part A — Lists (roadmap topics are rendered from data collections).
// REQUIREMENT: Part B — Empty and selected states provide clear feedback while navigating roadmap content.
export default function Roadmaps() {
  return <LegacyPage pageName="roadmaps" html={html} />;
}
