"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// ----------------------------------------------------------------------------
//  Keyboard: choose and focus the next one along
// ----------------------------------------------------------------------------
function onRowKey(e, { choices, value, onChange }) {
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
const stopAt = ({ choices, value }) => (choices.some((c) => c.id === value) ? value : choices[0]?.id);
// ----------------------------------------------------------------------------
//  Tabs
// ----------------------------------------------------------------------------
export function Tabs(props) {
    const { choices, value, label, onChange } = props;
    return (_jsx("div", { className: "tabs", role: "tablist", "aria-label": label, onKeyDown: (e) => onRowKey(e, props), children: choices.map((c) => (_jsx("button", { type: "button", role: "tab", className: "tab", "aria-selected": c.id === value, tabIndex: c.id === stopAt(props) ? 0 : -1, onClick: () => onChange(c.id), children: c.label }, c.id))) }));
}
// ----------------------------------------------------------------------------
//  Segmented choice: two to four options that switch a view
// ----------------------------------------------------------------------------
export function Segments(props) {
    const { choices, value, label, onChange } = props;
    return (_jsx("div", { className: "segments", role: "radiogroup", "aria-label": label, onKeyDown: (e) => onRowKey(e, props), children: choices.map((c) => (_jsx("button", { type: "button", role: "radio", className: "segment", "aria-checked": c.id === value, tabIndex: c.id === stopAt(props) ? 0 : -1, onClick: () => onChange(c.id), children: c.label }, c.id))) }));
}
