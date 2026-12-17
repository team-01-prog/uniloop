// REQUIREMENT: Part A — React Router (10+ routed views, shared layout, and 404 route).
// REQUIREMENT: Part A — Protected Routes (student pages require login; Admin requires the admin role).
// REQUIREMENT: Part B — Navigation and 404 feedback (unknown paths show a Home link).
import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import AppProviders from "./components/AppProviders";
import PageRoute from "./components/PageRoute";
import NotFound from "./components/NotFound";
import ApiStatus from "./components/ApiStatus";
import Admin from "./pages/Admin";
import ProtectedRoute from "./components/ProtectedRoute";
import "./styles/sample.css";
import "./styles/react-support.css";

// Part A - React: HashRouter and Routes provide the page navigation required by the project.
// Part B - Usability: the wildcard route displays a clear 404 page instead of a blank screen.
function AppRoutes() {
  return <>
      <ApiStatus />
      <Routes>
        {/* Part A - React: keep the shared page layout mounted while React Router selects the current path. */}
        <Route element={<PageRoute />}>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/home" element={null} />
          <Route path="/features" element={null} />
          <Route path="/tools" element={null} />
          {/* Part A - React: each tool has a dedicated route, opened from its content-card on Tools. */}
          {/* Part B - Usability: each detail view includes a clear way back to the Tools cards. */}
          <Route path="/dark-mode" element={null} />
          <Route path="/login" element={null} />
          <Route path="/events" element={null} />
          <Route path="/roadmaps" element={null} />
          <Route path="/faq" element={null} />
          <Route path="/blog" element={null} />
          <Route path="/blog/:slug" element={null} />
          <Route path="/contact" element={null} />
          <Route path="/register" element={null} />
          <Route path="/internships" element={null} />

          {/* Part A: only an authenticated account with the admin role can open the Admin page. */}
          <Route element={<ProtectedRoute adminOnly />}>
            <Route path="/admin" element={<Admin />} />
          </Route>

          {/* Part A - React: protect student-only pages with the shared authentication Context.
              Part B - Usability: keep the requested destination so Login can return the user afterward. */}
          <Route element={<ProtectedRoute />}>
            {/* Personal student information is available only after login. */}
            <Route path="/notes-hub" element={null} />
            <Route path="/updates" element={null} />
            <Route path="/cv" element={null} />
            <Route path="/study" element={null} />
            <Route path="/gpa-calculator" element={null} />
            <Route path="/quick-task-list" element={null} />
            <Route path="/typing-speed-test" element={null} />
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>;
}

// Part A - React: HashRouter supports client-side routes on static hosting.
// Part B - Usability: route changes do not require a full-page reload.
export default function App() {
  return <HashRouter>
      <AppProviders>
        <AppRoutes />
      </AppProviders>
    </HashRouter>;
}
