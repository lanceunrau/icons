"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// ============================================================================
//  Date field: a dropdown whose list is a month calendar
// ----------------------------------------------------------------------------
//  Values are "YYYY-MM-DD", or "" for no date.
// ============================================================================
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "../react.js";
import { IconButton } from "./Button.js";
import { addDays, addMonths, formatDate, localToday, monthWeeks } from "./dates.js";
import { usePopover } from "./usePopover.js";
// ----------------------------------------------------------------------------
//  The user's locale and today: only known in the browser, so prerendered
//  pages start with "24 Dec 2026" style dates and no day marked as today
// ----------------------------------------------------------------------------
const never = () => () => { };
const useLocale = () => useSyncExternalStore(never, () => navigator.language, () => "en-GB");
const useToday = () => useSyncExternalStore(never, localToday, () => "");
export function Calendar({ value, min = "", max = "", required, onPick }) {
    const locale = useLocale();
    const today = useToday();
    const grid = useRef(null);
    const refocus = useRef(false);
    // ---- The day the keyboard is on; it decides the month shown ----
    const [cursor, setCursor] = useState("");
    const at = cursor || value || today || "2000-01-01";
    const allowed = (day) => (!min || day >= min) && (!max || day <= max);
    function pick(day) {
        if (day && !allowed(day))
            return;
        setCursor("");
        onPick(day);
    }
    // ---- Keyboard: arrows move a day or a week, Page Up/Down a month ----
    useEffect(() => {
        if (!refocus.current)
            return;
        refocus.current = false;
        grid.current?.querySelector('[tabindex="0"]')?.focus();
    }, [cursor]);
    function onKey(e) {
        const moves = {
            ArrowLeft: () => addDays(at, -1),
            ArrowRight: () => addDays(at, 1),
            ArrowUp: () => addDays(at, -7),
            ArrowDown: () => addDays(at, 7),
            PageUp: () => addMonths(at, -1),
            PageDown: () => addMonths(at, 1),
        };
        const to = moves[e.key]?.();
        if (!to)
            return;
        e.preventDefault();
        refocus.current = true;
        setCursor(to);
    }
    const weeks = monthWeeks(at);
    return (_jsxs("div", { className: "calendar", children: [_jsxs("div", { className: "calendar__head", children: [_jsx(IconButton, { icon: "chevron-left", label: "Previous month", className: "calendar__arrow", onClick: () => setCursor(addMonths(at, -1)) }), _jsx("span", { className: "calendar__title", "aria-live": "polite", children: formatDate(at, locale, { month: "long", year: "numeric" }) }), _jsx(IconButton, { icon: "chevron-right", label: "Next month", className: "calendar__arrow", onClick: () => setCursor(addMonths(at, 1)) })] }), _jsxs("div", { ref: grid, role: "grid", "aria-label": "Days", onKeyDown: onKey, children: [_jsx("div", { role: "row", className: "calendar__week", children: weeks[0].map((day) => (_jsx("span", { role: "columnheader", "aria-label": formatDate(day, locale, { weekday: "long" }), className: "calendar__weekday", children: formatDate(day, locale, { weekday: "narrow" }) }, day))) }), weeks.map((week) => (_jsx("div", { role: "row", className: "calendar__week", children: week.map((day) => (_jsx("div", { role: "gridcell", "aria-selected": day === value, children: _jsx("button", { type: "button", className: [
                                    "calendar__day",
                                    day.slice(0, 7) !== at.slice(0, 7) && "calendar__day--outside",
                                    day === value && "calendar__day--chosen",
                                ]
                                    .filter(Boolean)
                                    .join(" "), "aria-label": formatDate(day, locale, { dateStyle: "full" }), "aria-current": day === today ? "date" : undefined, "aria-disabled": !allowed(day), tabIndex: day === at ? 0 : -1, "data-autofocus": day === at ? true : undefined, onClick: () => pick(day), children: Number(day.slice(8)) }) }, day))) }, week[0])))] }), _jsxs("div", { className: "calendar__foot", children: [_jsx("button", { type: "button", className: "calendar__link", disabled: !today || !allowed(today), onClick: () => pick(today), children: "Today" }), !required && (_jsx("button", { type: "button", className: "calendar__link", onClick: () => pick(""), children: "Clear" }))] })] }));
}
export function DateField({ value, label, placeholder = "No date", small, disabled, onChange, ...limits }) {
    const { open, setOpen, close, trigger, panel, onKeyDown, onBlur } = usePopover();
    const locale = useLocale();
    const text = value ? formatDate(value, locale, { day: "numeric", month: "short", year: "numeric" }) : placeholder;
    return (_jsxs(_Fragment, { children: [_jsxs("button", { ref: trigger, type: "button", className: small ? "dropdown__trigger small-controls" : "dropdown__trigger", "aria-haspopup": "dialog", "aria-expanded": open, "aria-label": `${label}: ${text}`, disabled: disabled, onClick: () => setOpen(!open), onKeyDown: (e) => {
                    if (e.key !== "ArrowDown")
                        return;
                    e.preventDefault();
                    setOpen(true);
                }, children: [_jsx(Icon, { name: "calendar-days", size: 16 }), _jsx("span", { className: value ? "dropdown__label date-field__value" : "dropdown__label dropdown__label--empty", children: text }), _jsx(Icon, { name: "chevron-down", size: 14, className: "dropdown__chevron" })] }), open && (_jsx("div", { ref: panel, popover: "manual", role: "dialog", "aria-label": label, className: "menu-surface menu-surface--calendar", onKeyDown: onKeyDown, onBlur: onBlur, children: _jsx(Calendar, { ...limits, value: value, onPick: (v) => {
                        onChange(v);
                        close();
                    } }) }))] }));
}
