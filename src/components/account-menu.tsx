"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LogOut, Settings } from "lucide-react";
import { logout } from "@/app/(auth)/actions";

type AccountMenuProps = { username: string; avatarUrl: string | null };

const ITEM_CLASS =
  "flex w-full cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/**
 * The navbar's avatar button with a small panel for settings and logging out.
 * A plain disclosure rather than an ARIA menu, so Tab moves through it as usual.
 */
export const AccountMenu = ({ username, avatarUrl }: AccountMenuProps) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="relative"
      onBlur={(event) => {
        // Tabbing out closes it. A null target is a click on something that
        // takes no focus, which the pointer listener above handles.
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label="Account menu"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((current) => !current)}
        className={`relative block size-9 cursor-pointer overflow-hidden rounded-full bg-surface ring-1 transition-shadow hover:ring-2 hover:ring-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          open ? "ring-2 ring-accent" : "ring-border"
        }`}
      >
        <Image src={avatarUrl || "/default-avatar.png"} alt="" fill sizes="36px" className="object-cover" />
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute top-full right-0 mt-2 w-56 rounded-lg border border-border bg-surface-elevated p-1.5 shadow-xl shadow-black/40"
      >
        <p className="truncate px-3 py-2 text-sm font-medium text-foreground">{username}</p>
        <Link href="/settings" onClick={() => setOpen(false)} className={ITEM_CLASS}>
          <Settings aria-hidden="true" className="size-4" />
          Settings
        </Link>
        <form action={logout} className="mt-1.5 border-t border-border pt-1.5">
          <button type="submit" className={ITEM_CLASS}>
            <LogOut aria-hidden="true" className="size-4" />
            Log out
          </button>
        </form>
      </div>
    </div>
  );
};
