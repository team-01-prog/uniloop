# Reusable React components

1. `ApiStatus.jsx` — checks the configured API health endpoint and displays loading, error, or success feedback.
2. `AppProviders.jsx` — wraps the app in shared providers.
3. `EmptyState.jsx` — shows a message when a list has no records.
4. `FeedbackMessage.jsx` — displays accessible success or error feedback.
5. `LegacyFormPortal.jsx` — places a React-authored form into a mount point in the preserved sample-page layout.
6. `LegacyFooter.jsx` — renders the original sample footer markup.
7. `LegacyHeader.jsx` — renders the original sample header markup.
8. `LegacyPage.jsx` — renders one original sample page and its React form portals.
9. `LegacySite.jsx` — mounts the sample header, page sections, footer, toast, and original interaction script.
10. `LegacyToast.jsx` — provides the toast container used by the original interaction script.
11. `LoadingState.jsx` — displays accessible loading feedback.
12. `NotFound.jsx` — displays the 404 page and Home link.
13. `PageRoute.jsx` — keeps the sample site mounted inside the React Router route layout.
14. `ProtectedRoute.jsx` — checks login state and, when requested, the demo admin role before rendering a nested route.
