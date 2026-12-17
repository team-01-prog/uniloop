// REQUIREMENT: Part A — useEffect (loads API data when the endpoint changes).
// REQUIREMENT: Part A — useState (stores response data, loading state, and errors).
// REQUIREMENT: Part A — API calls (uses the shared Axios service rather than calling fetch in page components).
// REQUIREMENT: Part B — Loading and error feedback (exposes loading/error states and cancels stale requests).
import { useEffect, useState } from "react";
import api from "../services/api";

// Part A - React: reusable API hook with useEffect, endpoint dependency, and request states.
export default function useFetch(endpoint) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(endpoint));
  const [error, setError] = useState("");
  useEffect(() => {
    // Part A - React: skip the request when no endpoint is configured.
    if (!endpoint) {
      setData(null);
      setLoading(false);
      setError("");
      return undefined;
    }

    // Part B - Usability: cancel an old request when the endpoint changes or the page unmounts.
    const controller = new AbortController();
    setLoading(true);
    setError("");

    // Part A - React: fetch API data whenever the endpoint dependency changes.
    api.get(endpoint, {
      signal: controller.signal
    }).then(response => setData(response.data)).catch(err => {
      if (err.name !== "CanceledError" && err.code !== "ERR_CANCELED") {
        setError(err.message || "Could not load data. Please try again.");
      }
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [endpoint]);
  return {
    data,
    loading,
    error
  };
}
