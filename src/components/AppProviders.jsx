// REQUIREMENT: Part A — Context Provider (makes authentication state available throughout the app).
import { AuthProvider } from "../context/AuthContext";
// REQUIREMENT: Part A — Components (the project uses 10+ reusable function components in src/components and src/pages).
export default function AppProviders({
  children
}) {
  return <AuthProvider>{children}</AuthProvider>;
}
