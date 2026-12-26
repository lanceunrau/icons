"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// ============================================================================
//  Tabs and segmented choices
// ----------------------------------------------------------------------------
//  Both are one stop for Tab; arrow keys, Home and End move the choice. Tabs
//  come with their content: the selected tab joins its box as one shape.
// ============================================================================
import { useId } from "react";
// ----------------------------------------------------------------------------
//  Keyboard: choose and focus the next one along
// ----------------------------------------------------------------------------
export function onRowKey(e, { choices, value, onChange }) {
    const at = choices.findIndex((c) => c.id === value);
    const last = choices.length - 1;
    const moves = {
        ArrowLeft: at <= 0 ? last : at - 1,
        ArrowRight: at >= last ? 0 : at + 1,
        Home: 0,
        End: last,
    };
    const to = moves[e.key];
    if (to === undefined || last < 0)
        return;
    e.preventDefault();
    onChange(choices[to].id);
    e.currentTarget.children[to].focus();
}
/** The one Tab stops on: the chosen one, or the first if none is */
export const stopAt = ({ choices, value }) => (choices.some((c) => c.id === value) ? value : choices[0]?.id);
export function Tabs({ small, children, ...row }) {
    const { choices, value, label, onChange } = row;
    const id = useId();
    return (_jsxs("div", { className: small ? "tabs small-controls" : "tabs", children: [_jsx("div", { className: "tabs__row", role: "tablist", "aria-label": label, onKeyDown: (e) => onRowKey(e, row), children: choices.map((c) => (_jsx("button", { id: `${id}-${c.id}`, type: "button", role: "tab", className: "tab", "aria-selected": c.id === value, "aria-controls": `${id}-panel`, tabIndex: c.id === stopAt(row) ? 0 : -1, onClick: () => onChange(c.id), children: c.label }, c.id))) }), _jsx("div", { id: `${id}-panel`, className: "tabs__panel", role: "tabpanel", "aria-labelledby": `${id}-${value}`, tabIndex: 0, children: children })] }));
}
// ----------------------------------------------------------------------------
//  Segmented choice: two to four options that switch a view
// ----------------------------------------------------------------------------
export function Segments(props) {
    const { choices, value, label, onChange } = props;
    return (_jsx("div", { className: "segments", role: "radiogroup", "aria-label": label, onKeyDown: (e) => onRowKey(e, props), children: choices.map((c) => (_jsx("button", { type: "button", role: "radio", className: "segment", "aria-checked": c.id === value, tabIndex: c.id === stopAt(props) ? 0 : -1, onClick: () => onChange(c.id), children: c.label }, c.id))) }));
}
