"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// ============================================================================
//  Dropdown: choose one from a list
// ----------------------------------------------------------------------------
//  Opening it turns the field into a search box; typing narrows the options.
//  Focus stays in the field the whole time.
// ============================================================================
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "../react.js";
import { usePopover } from "./usePopover.js";
// ============================================================================
//  Search: every word typed, in any order, ignoring case and accents
// ============================================================================
const plain = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
function search(options, query) {
    const typed = plain(query);
    if (!typed)
        return options;
    const words = typed.split(/\s+/);
    return options.filter((o) => words.every((w) => plain(o.label).includes(w)));
}
/** The option to highlight: the first that starts with what's typed, or the first */
function bestMatch(found, query) {
    return Math.max(0, found.findIndex((o) => plain(o.label).startsWith(plain(query))));
}
export function OptionList({ id, options, value, active, label, onActive, onPick }) {
    return (_jsx("div", { id: id, className: "dropdown__list", role: "listbox", "aria-label": label, children: options.map((o, i) => (_jsxs("div", { role: "presentation", children: [o.group && o.group !== options[i - 1]?.group && (_jsx("div", { className: "dropdown__heading", role: "presentation", children: o.group })), _jsxs("div", { id: `${id}-${i}`, role: "option", "aria-selected": o.value === value, className: i === active ? "dropdown__option dropdown__option--active" : "dropdown__option", onPointerMove: () => onActive?.(i), onClick: () => onPick?.(o.value), children: [o.icon && _jsx(Icon, { name: o.icon, size: 16 }), o.label, o.value === value && _jsx(Icon, { name: "check", size: 14, className: "dropdown__check" })] })] }, o.value))) }));
}
export function Dropdown({ options, value, label, placeholder = "Choose", small, disabled, onChange }) {
    const { open, setOpen, trigger, panel } = usePopover();
    const input = useRef(null);
    const listId = useId();
    const [query, setQuery] = useState("");
    const [active, setActive] = useState(0);
    const chosen = options.find((o) => o.value === value);
    const found = search(options, query);
    const icon = open ? "search" : chosen?.icon;
    // ---- Open, close and pick ----
    function show(text = "") {
        setQuery(text);
        setActive(text ? bestMatch(search(options, text), text) : Math.max(0, options.findIndex((o) => o.value === value)));
        setOpen(true);
    }
    function pick(picked) {
        setOpen(false);
        onChange(picked);
        // On a phone, leaving the field puts the keyboard away
        if (window.matchMedia("(pointer: coarse)").matches)
            input.current?.blur();
    }
    // ---- Closed with focus: its text is selected, so typing starts a new search ----
    useEffect(() => {
        if (!open && document.activeElement === input.current)
            input.current?.select();
    }, [open, value]);
    // ---- Keyboard: arrows move, Enter picks, Escape closes ----
    function moveTo(index) {
        setActive(index);
        document.getElementById(`${listId}-${index}`)?.scrollIntoView({ block: "nearest" });
    }
    function onKey(e) {
        if (e.nativeEvent.isComposing)
            return;
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!open)
                show();
            else if (found.length)
                moveTo((active + (e.key === "ArrowDown" ? 1 : -1) + found.length) % found.length);
        }
        else if (e.key === "Enter") {
            e.preventDefault();
            if (!open)
                show();
            else if (found[active])
                pick(found[active].value);
        }
        else if (e.key === "Escape" && open) {
            e.preventDefault();
            e.stopPropagation();
            setOpen(false);
        }
    }
    return (_jsxs(_Fragment, { children: [_jsxs("label", { ref: trigger, className: small ? "dropdown__trigger dropdown__trigger--search small-controls" : "dropdown__trigger dropdown__trigger--search", children: [icon && _jsx(Icon, { name: icon, size: 16 }), _jsx("input", { ref: input, type: "text", role: "combobox", className: "dropdown__input", "aria-label": label, "aria-expanded": open, "aria-controls": open ? listId : undefined, "aria-autocomplete": "list", "aria-activedescendant": open && found[active] ? `${listId}-${active}` : undefined, autoComplete: "off", autoCorrect: "off", spellCheck: false, disabled: disabled, value: open ? query : (chosen?.label ?? ""), placeholder: open ? "Search" : placeholder, onClick: () => {
                            if (!open)
                                show();
                        }, onFocus: (e) => e.target.select(), onBlur: () => setOpen(false), onKeyDown: onKey, onChange: (e) => show(e.target.value) }), _jsx(Icon, { name: "chevron-down", size: 14, className: "dropdown__chevron" })] }), open && (_jsxs("div", { ref: panel, popover: "manual", className: "menu-surface", onMouseDown: (e) => e.preventDefault(), children: [found.length > 0 ? (_jsx(OptionList, { id: listId, options: found, value: value, active: active, label: label, onActive: setActive, onPick: pick })) : (_jsx("p", { className: "dropdown__none", children: "No matches" })), _jsx("span", { role: "status", className: "visually-hidden", children: query && `${found.length} found` })] }))] }));
}
