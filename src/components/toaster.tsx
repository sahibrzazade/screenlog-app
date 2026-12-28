"use client";

import { useEffect, useRef } from "react";
import { Toaster as SonnerToaster } from "sonner";

/**
 * The app's toasts, at the top right just below the navbar (h-14).
 *
 * An open modal dialog covers the rest of the page and makes it inert, so
 * toasts outside it would be dimmed, unclickable and silent for screen
 * readers. While one is open, the toasts' element moves into it. Moving the
 * element, instead of rendering a second toaster, keeps the visible toasts.
 */
export const Toaster = () => {
  // React only knows the home element; the one inside it is what moves.
  const homeRef = useRef<HTMLDivElement>(null);
  const toastsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const home = homeRef.current;
    const toasts = toastsRef.current;
    if (!home || !toasts) return;

    // In opening order, which the DOM order doesn't tell: the last is on top.
    let openDialogs: HTMLDialogElement[] = [];

    const update = () => {
      const open = [...document.querySelectorAll<HTMLDialogElement>("dialog[open]")];
      openDialogs = [
        ...openDialogs.filter((dialog) => open.includes(dialog)),
        ...open.filter((dialog) => !openDialogs.includes(dialog)),
      ];
      const target = openDialogs.at(-1) ?? home;
      if (toasts.parentElement !== target || !toasts.isConnected) target.append(toasts);
    };

    update();
    // childList too: a dialog can be unmounted while it is open.
    const observer = new MutationObserver(update);
    observer.observe(document.body, { subtree: true, childList: true, attributeFilter: ["open"] });
    return () => {
      observer.disconnect();
      home.append(toasts);
    };
  }, []);

  return (
    <div ref={homeRef}>
      <div ref={toastsRef}>
        <SonnerToaster position="top-right" offset={{ top: "4.5rem" }} mobileOffset={{ top: "4.25rem" }} />
      </div>
    </div>
  );
};
