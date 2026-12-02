"use client";

import { useEffect } from "react";

/**
 * Opens the folded section (components/Fold.tsx) that holds the `#anchor` the
 * reader came for: a link from another page to a past strike, the index entry
 * of a fold, a "see the table" jump link. Chromium already expands a closed
 * <details> for a fragment inside it; this covers the other browsers and the
 * fold itself as the target. Runs once per page however many folds render it
 * (the first instance registers the listener), and on `hashchange`. It only
 * opens what the reader asked for, so it moves nothing on a plain visit.
 */
let registered = false;

function openTarget() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (!id) return;
  const target = document.getElementById(id);
  const fold = target?.closest("details");
  if (!target || !fold || fold.open) return;
  fold.open = true;
  target.scrollIntoView();
}

export function OpenFoldOnHash() {
  useEffect(() => {
    if (registered) return;
    registered = true;
    openTarget();
    window.addEventListener("hashchange", openTarget);
    return () => {
      registered = false;
      window.removeEventListener("hashchange", openTarget);
    };
  }, []);
  return null;
}
