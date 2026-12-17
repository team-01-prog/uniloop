// CSS CONNECTION MAP:
// src/styles/react-support.css:
//   .admin-empty, .admin-empty p, .muted-text, .uniloop-feature-tile small, .admin-empty
// Part B — reusable message shown instead of leaving an empty list or section blank.
// REQUIREMENT: Part B — Empty states (shows helpful text instead of leaving an empty list blank).
// REQUIREMENT: Part A — Props (title and message let parent lists reuse the same empty-state component).
export default function EmptyState({
  title = "No items yet",
  message = "Add an item to see it here."
}) {
  return <div className="admin-empty" role="status">
      <strong>{title}</strong>
      <p>{message}</p>
    </div>;
}
