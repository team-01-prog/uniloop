// REQUIREMENT: Part A — Reusable component and props (targetId and children control where a form is mounted).
import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";

// Mount a React-owned form into a placeholder inside the original sample page markup.
// useLayoutEffect makes the form available before the legacy page script attaches its listeners.
export default function LegacyFormPortal({
  targetId,
  children
}) {
  const [target, setTarget] = useState(null);
  useLayoutEffect(() => {
    setTarget(document.getElementById(targetId));
  }, [targetId]);
  return target ? createPortal(children, target) : null;
}
