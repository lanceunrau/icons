"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// ============================================================================
//  Dropdown: choose one from a list
// ============================================================================
import { useId, useState } from "react";
import { Icon } from "../react.js";
import { usePopover } from "./usePopover.js";
export function OptionList({ options, value, label, onPick }) {
    const id = useId();
    const [active, setActive] = useState(() => Math.max(0, options.findIndex((o) => o.value === value)));
    const optionId = (i) => `${id}-${i}`;
    // ---- Keyboard: arrows move, Enter picks, a letter jumps ----
    function moveTo(i) {
        const to = Math.max(0, Math.min(options.length - 1, i));
        setActive(to);
        document.getElementById(optionId(to))?.scrollIntoView({ block: "nearest" });
    }
    function onKey(e) {
        if (e.ctrlKey || e.metaKey || e.altKey)
            return;
        if (e.key === "ArrowDown")
            moveTo(active + 1);
        else if (e.key === "ArrowUp")
            moveTo(active - 1);
        else if (e.key === "Home")
            moveTo(0);
        else if (e.key === "End")
            moveTo(options.length - 1);
        else if (e.key === "Enter" || e.key === " ") {
            if (options[active])
                onPick(options[active].value);
        }
        else if (e.key.length === 1) {
            const hit = options.findIndex((o) => o.label.toLowerCase().startsWith(e.key.toLowerCase()));
            if (hit >= 0)
                moveTo(hit);
        }
        else
            return;
        e.preventDefault();
    }
    return (_jsx("div", { className: "dropdown__list", role: "listbox", tabIndex: 0, "aria-label": label, "aria-activedescendant": options.length ? optionId(active) : undefined, "data-autofocus": true, onKeyDown: onKey, children: options.map((o, i) => (_jsxs("div", { role: "presentation", children: [o.group && o.group !== options[i - 1]?.group && (_jsx("div", { className: "dropdown__heading", role: "presentation", children: o.group })), _jsxs("div", { id: optionId(i), role: "option", "aria-selected": o.value === value, className: i === active ? "dropdown__option dropdown__option--active" : "dropdown__option", onPointerMove: () => setActive(i), onClick: () => onPick(o.value), children: [o.icon && _jsx(Icon, { name: o.icon, size: 16 }), o.label, o.value === value && _jsx(Icon, { name: "check", size: 14, className: "dropdown__check" })] })] }, o.value))) }));
}
export function Dropdown({ options, value, label, placeholder = "Choose", disabled, onChange }) {
    const { open, setOpen, close, trigger, panel, onKeyDown, onBlur } = usePopover();
    const chosen = options.find((o) => o.value === value);
    return (_jsxs(_Fragment, { children: [_jsxs("button", { ref: trigger, type: "button", className: "dropdown__trigger", "aria-haspopup": "listbox", "aria-expanded": open, "aria-label": `${label}: ${chosen?.label ?? placeholder}`, disabled: disabled, onClick: () => setOpen(!open), onKeyDown: (e) => {
                    if (e.key !== "ArrowDown" && e.key !== "ArrowUp")
                        return;
                    e.preventDefault();
                    setOpen(true);
                }, children: [chosen?.icon && _jsx(Icon, { name: chosen.icon, size: 16 }), _jsx("span", { className: chosen ? "dropdown__label" : "dropdown__label dropdown__label--empty", children: chosen?.label ?? placeholder }), _jsx(Icon, { name: "chevron-down", size: 14, className: "dropdown__chevron" })] }), open && (_jsx("div", { ref: panel, popover: "manual", className: "menu-surface", onKeyDown: onKeyDown, onBlur: onBlur, children: _jsx(OptionList, { options: options, value: value, label: label, onPick: (v) => {
                        onChange(v);
                        close();
                    } }) }))] }));
}
