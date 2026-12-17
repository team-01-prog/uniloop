import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import LegacyHeader from "./LegacyHeader";
import LegacyFooter from "./LegacyFooter";
import LegacyToast from "./LegacyToast";
import Home from "../pages/Home";
import Features from "../pages/Features";
import Tools from "../pages/Tools";
import Login from "../pages/Login";
import NotesHub from "../pages/NotesHub";
import Updates from "../pages/Updates";
import CVBuilder from "../pages/CVBuilder";
import Events from "../pages/Events";
import Roadmaps from "../pages/Roadmaps";
import Study from "../pages/Study";
import FAQ from "../pages/FAQ";
import Blog from "../pages/Blog";
import Contact from "../pages/Contact";

// Part A - React: reuse the page components instead of duplicating page markup.
// Part B - Usability: keeping the existing IDs preserves current forms and page interactions.
// REQUIREMENT: Part A — Props and reusable components (composes shared header, footer, toast, and page components).
// REQUIREMENT: Part A — useEffect (reacts to route changes and loads the legacy helper after mount).
const originalPages = [["home", Home], ["features", Features], ["tools", Tools], ["login", Login], ["notes-hub", NotesHub], ["updates", Updates], ["cv", CVBuilder], ["events", Events], ["roadmaps", Roadmaps], ["study", Study], ["faq", FAQ], ["blog", Blog], ["contact", Contact]];
export default function LegacySite() {
  const location = useLocation();

  // Part A - React: read the active React Router path after each navigation.
  // Part B - Usability: notify the existing page script so the correct page section is shown.
  useEffect(() => {
    window.dispatchEvent(new Event("uniloop-router-change"));
  }, [location.pathname, location.search]);
  useEffect(() => {
    // Part A - React: load the sample-site helper after React mounts all page sections.
    // Part B - Usability: it keeps legacy navigation and theme controls working; new tool forms stay in React.
    const script = document.createElement("script");
    script.src = "/legacy.js";
    script.async = false;
    script.dataset.uniloopLegacy = "true";
    document.body.appendChild(script);
    return () => {
      // Part A - React: clean up the script element when this component unmounts.
      script.remove();
    };
  }, []);
  return <>
      <LegacyHeader />
      {/* Part B - Usability: provide a keyboard-focusable main-content target for accessible navigation. */}
      <main id="main-content" tabIndex="-1">
        {originalPages.map(([name, PageComponent]) => <PageComponent key={name} />)}
      </main>
      <LegacyFooter />
      <LegacyToast />
    </>;
}
