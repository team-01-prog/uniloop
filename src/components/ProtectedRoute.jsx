// REQUIREMENT: Part A — Protected Routes (checks login state and admin role before rendering nested routes).
// REQUIREMENT: Part B — Navigation feedback (returns logged-out visitors to Login and unauthorized users Home).
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Part A - React: use a route guard for signed-in pages and the admin-only route.
// Part B - Usability: send signed-out users to Login and unauthorized users to Home.
export default function ProtectedRoute({
  adminOnly = false
}) {
  const {
    user
  } = useAuth();
  const location = useLocation();
  if (!user) {
    sessionStorage.setItem("ul_next", location.pathname.slice(1));
    return <Navigate to="/login" replace state={{
      from: location
    }} />;
  }
  if (adminOnly && user.role !== "admin") return <Navigate to="/home" replace />;
  return <Outlet />;
}
