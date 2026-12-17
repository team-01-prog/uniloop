// REQUIREMENT: Part A — API connection status (uses the shared custom data hook).
// REQUIREMENT: Part B — Loading and failure feedback (announces connection state accessibly).
import useFetch from "../hooks/useFetch";
import LoadingState from "./LoadingState";
import FeedbackMessage from "./FeedbackMessage";

export default function ApiStatus() {
  const configuredUrl = import.meta.env.VITE_API_URL;
  const { data, loading, error } = useFetch(configuredUrl ? "/health" : "");

  if (!configuredUrl) return null;
  if (loading) return <div aria-live="polite"><LoadingState message="Connecting to UniCircle server..." /></div>;
  if (error) return <div role="status" aria-live="polite"><FeedbackMessage type="error">{error}</FeedbackMessage></div>;

  return (
    <div role="status" aria-live="polite">
      <FeedbackMessage>{`${data?.statusCode || 200}: Server connected.`}</FeedbackMessage>
    </div>
  );
}
