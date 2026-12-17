// REQUIREMENT: Part A — 404 route component.
// REQUIREMENT: Part B — Navigation (provides a clear Return to Home link).
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-20 text-center">
      <h1 className="display-font text-4xl font-extrabold">404: Page not found</h1>
      <p className="mt-4 muted-text">404: The page you requested does not exist.</p>
      <Link className="button gradient-background mt-6 px-6 py-3 text-white" to="/home">
        Return to Home
      </Link>
    </main>
  );
}
