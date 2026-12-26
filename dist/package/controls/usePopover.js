"use client";
// ============================================================================
//  usePopover: a menu in the top layer, placed against its trigger
// ----------------------------------------------------------------------------
//  Opens 4px below the trigger, or above when there's no room below. The top
//  layer keeps scrolling panels and tables from clipping it. Render the panel
//  only while `open`, with popover="manual" and the panel ref.
// ============================================================================
import { useEffect, useRef, useState } from "react";
const GAP = 4;
const EDGE = 8;
// ----------------------------------------------------------------------------
//  Placement: --menu-room tells the panel how tall it can be, which also keeps
//  it clear of a phone's on-screen keyboard
// ----------------------------------------------------------------------------
function place(trigger, panel, keepSide = false) {
    const t = trigger.getBoundingClientRect();
    const view = window.visualViewport;
    const top = (view?.offsetTop ?? 0) + EDGE;
    const bottom = (view ? view.offsetTop + view.height : window.innerHeight) - EDGE;
    const below = bottom - t.bottom - GAP;
    const above = t.top - GAP - top;
    // ---- Measure at full size, then pick a side ----
    panel.style.minWidth = `${Math.min(t.width, window.innerWidth - EDGE * 2)}px`;
    panel.style.removeProperty("--menu-room");
    if (!keepSide || !panel.dataset.side)
        panel.dataset.side = panel.offsetHeight <= below || below >= above ? "below" : "above";
    const isBelow = panel.dataset.side === "below";
    panel.style.setProperty("--menu-room", `${Math.max(120, isBelow ? below : above)}px`);
    panel.style.top = `${isBelow ? t.bottom + GAP : t.top - GAP - panel.offsetHeight}px`;
    panel.style.left = `${Math.max(EDGE, Math.min(t.left, window.innerWidth - panel.offsetWidth - EDGE))}px`;
}
// ----------------------------------------------------------------------------
//  Hook
// ----------------------------------------------------------------------------
export function usePopover() {
    const [open, setOpen] = useState(false);
    const trigger = useRef(null);
    const panel = useRef(null);
    useEffect(() => {
        const t = trigger.current;
        const p = panel.current;
        if (!open || !t || !p)
            return;
        // ---- Show it, then move focus to the part marked data-autofocus ----
        p.showPopover();
        place(t, p);
        p.querySelector("[data-autofocus]")?.focus({ preventScroll: true });
        p.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
        // ---- Follow the trigger; a press outside closes ----
        const follow = () => place(t, p);
        const onScroll = (e) => {
            if (!p.contains(e.target))
                follow();
        };
        const onDown = (e) => {
            const target = e.target;
            if (!t.contains(target) && !p.contains(target))
                setOpen(false);
        };
        const resized = new ResizeObserver(() => place(t, p, true));
        resized.observe(p);
        window.addEventListener("scroll", onScroll, true);
        window.addEventListener("resize", follow);
        window.visualViewport?.addEventListener("resize", follow);
        document.addEventListener("pointerdown", onDown);
        return () => {
            resized.disconnect();
            window.removeEventListener("scroll", onScroll, true);
            window.removeEventListener("resize", follow);
            window.visualViewport?.removeEventListener("resize", follow);
            document.removeEventListener("pointerdown", onDown);
        };
    }, [open]);
    /** Closes and puts focus back on the trigger */
    const close = () => {
        setOpen(false);
        trigger.current?.focus();
    };
    // ---- Panel: Escape closes; so does tabbing out of it ----
    const onKeyDown = (e) => {
        if (e.key !== "Escape")
            return;
        e.preventDefault();
        e.stopPropagation();
        close();
    };
    const onBlur = (e) => {
        const to = e.relatedTarget;
        if (to && !e.currentTarget.contains(to) && !trigger.current?.contains(to))
            setOpen(false);
    };
    return { open, setOpen, close, trigger, panel, onKeyDown, onBlur };
}
