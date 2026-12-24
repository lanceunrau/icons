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
//  Placement
// ----------------------------------------------------------------------------
function place(trigger, panel) {
    const t = trigger.getBoundingClientRect();
    panel.style.minWidth = `${Math.min(t.width, window.innerWidth - EDGE * 2)}px`;
    const { offsetWidth: width, offsetHeight: height } = panel;
    const below = t.bottom + GAP;
    const above = t.top - GAP - height;
    const fitsBelow = below + height <= window.innerHeight - EDGE;
    panel.style.top = `${fitsBelow || above < EDGE ? below : above}px`;
    panel.style.left = `${Math.max(EDGE, Math.min(t.left, window.innerWidth - width - EDGE))}px`;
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
        const onDown = (e) => {
            const target = e.target;
            if (!t.contains(target) && !p.contains(target))
                setOpen(false);
        };
        const resized = new ResizeObserver(follow);
        resized.observe(p);
        window.addEventListener("scroll", follow, true);
        window.addEventListener("resize", follow);
        document.addEventListener("pointerdown", onDown);
        return () => {
            resized.disconnect();
            window.removeEventListener("scroll", follow, true);
            window.removeEventListener("resize", follow);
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
