import { Outlet } from "react-router-dom";
import LegacySite from "./LegacySite";

// Part A - React: mount the shared site once and let React Router render nested route content.
// Part B - Usability: preserve the original page sections and their existing interactions.
// REQUIREMENT: Part A — Reusable function component (shared page shell wraps nested routes through Outlet).
// REQUIREMENT: Part A — Props/children composition (React Router supplies the nested page content).
export default function PageRoute() {
  return <>
      <LegacySite />
      <Outlet />
    </>;
}
