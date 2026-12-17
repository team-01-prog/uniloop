export default function LoadingState({
  message = "Loading, please wait..."
}) {
  // Animation: ul-spin (.8s linear infinite) in src/styles/react-support.css rotates the loading spinner.
  return <div className="status-message loading-indicator" role="status" aria-live="polite" aria-busy="true">
      <span className="loading-spinner" aria-hidden="true" />
      <span>{message}</span>
    </div>;
}
