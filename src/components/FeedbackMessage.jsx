// CSS CONNECTION MAP:
// src/styles/react-support.css:
//   .feedback-message, .feedback-message-success, .feedback-message-error
// CSS: src/styles/react-support.css styles .feedback-message and its success/error variants rendered here.
// Part B — one reusable, screen-reader-friendly success/error message component.
// REQUIREMENT: Part B — Feedback (reusable success and error messages with screen-reader announcements).
// REQUIREMENT: Part A — Props (children and type let parent forms choose the message and its status).
export default function FeedbackMessage({
  children,
  type = "success"
}) {
  if (!children) return null;
  const isError = type === "error";
  return <p className={`feedback-message ${isError ? "feedback-message-error" : "feedback-message-success"}`} role={isError ? "alert" : "status"} aria-live="polite">
      {children}
    </p>;
}