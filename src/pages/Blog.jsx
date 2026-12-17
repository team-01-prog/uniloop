import html from "../legacy/pages/blog.html?raw";
import LegacyPage from "../components/LegacyPage";

// Load the original Blog markup and mount it through the shared LegacyPage component.
// REQUIREMENT: Part A — Lists and route parameters render the selected article content.
// REQUIREMENT: Part B — Consistent typography and navigation are inherited from the shared site layout.
export default function Blog() {
  return <LegacyPage pageName="blog" html={html} />;
}
