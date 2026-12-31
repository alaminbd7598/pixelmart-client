"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const never = () => () => {};

/**
 * Keeps the main button of a page within reach on phones and tablets.
 * It takes the place of the bottom menu, or sits on top of it with `aboveTabs`.
 */
export function ActionBar({ aboveTabs = false, children }: { aboveTabs?: boolean; children: React.ReactNode }) {
  const inBrowser = useSyncExternalStore(never, () => true, () => false);
  if (!inBrowser) return null;
  return createPortal(
    <div className={`action-bar lg:hidden ${aboveTabs ? "action-bar-above" : ""}`}>{children}</div>,
    document.body,
  );
}
