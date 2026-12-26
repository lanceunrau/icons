"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// ============================================================================
//  Choices: radio buttons, checkboxes, switches and button groups
// ----------------------------------------------------------------------------
//  Radios, checkboxes and switches are the browser's own inputs, restyled, so
//  the keyboard, forms and screen readers work as usual. The round segmented
//  choice is in Tabs.tsx.
// ============================================================================
import { useId } from "react";
import { Icon } from "../react.js";
import { onRowKey, stopAt } from "./Tabs.js";
/** Class names, leaving out the ones that are off */
const classes = (...names) => names.filter(Boolean).join(" ");
// ----------------------------------------------------------------------------
//  Label, with an optional line under it
// ----------------------------------------------------------------------------
function ChoiceText({ label, hint }) {
    return (_jsxs("span", { className: "choice__text", children: [label, hint && _jsx("span", { className: "choice__hint", children: hint })] }));
}
export function RadioGroup({ choices, value, label, onChange, cards, small }) {
    const name = useId();
    return (_jsx("div", { className: classes("choices", cards && "choices--cards", small && "small-controls"), role: "radiogroup", "aria-label": label, children: choices.map((c) => (_jsxs("label", { className: classes("choice", cards && "choice--card"), children: [_jsx("input", { type: "radio", className: "choice__mark choice__mark--radio", name: name, value: c.id, checked: c.id === value, disabled: c.disabled, onChange: () => onChange(c.id) }), _jsx(ChoiceText, { label: c.label, hint: c.hint })] }, c.id))) }));
}
export function Checkbox({ label, hint, checked, mixed = false, onChange, disabled, small }) {
    return (_jsxs("label", { className: classes("choice", small && "small-controls"), children: [_jsxs("span", { className: "choice__box", children: [_jsx("input", { type: "checkbox", className: "choice__mark", 
                        // ---- The dash can only be set from script ----
                        ref: (input) => {
                            if (input)
                                input.indeterminate = mixed;
                        }, checked: checked, disabled: disabled, onChange: (e) => onChange(e.target.checked) }), _jsx(Icon, { name: mixed ? "minus" : "check", size: 16 })] }), _jsx(ChoiceText, { label: label, hint: hint })] }));
}
/** Takes effect at once: the label is on the left, the switch on the right */
export function Switch({ label, hint, checked, onChange, disabled, small }) {
    return (_jsxs("label", { className: classes("choice", "choice--switch", small && "small-controls"), children: [_jsx(ChoiceText, { label: label, hint: hint }), _jsx("input", { type: "checkbox", role: "switch", className: "switch", checked: checked, disabled: disabled, onChange: (e) => onChange(e.target.checked) })] }));
}
/** The inside of one button, and the names an icon-only one needs */
const buttonFace = ({ icon, iconOnly, label }) => (_jsxs(_Fragment, { children: [icon && _jsx(Icon, { name: icon, size: iconOnly ? 18 : 15 }), !iconOnly && label] }));
const buttonName = ({ iconOnly, label }) => (iconOnly ? { "aria-label": label, title: label } : {});
export function ButtonGroup({ small, ...row }) {
    const { choices, value, label, onChange } = row;
    return (_jsx("div", { className: classes("btn-group", small && "small-controls"), role: "radiogroup", "aria-label": label, onKeyDown: (e) => onRowKey(e, row), children: choices.map((c) => (_jsx("button", { type: "button", role: "radio", className: "btn", "aria-checked": c.id === value, tabIndex: c.id === stopAt(row) ? 0 : -1, onClick: () => onChange(c.id), ...buttonName(c), children: buttonFace(c) }, c.id))) }));
}
export function ToggleGroup({ choices, value, label, onChange, small }) {
    const toggle = (id) => onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
    return (_jsx("div", { className: classes("btn-group", small && "small-controls"), role: "group", "aria-label": label, children: choices.map((c) => (_jsx("button", { type: "button", className: "btn", "aria-pressed": value.includes(c.id), onClick: () => toggle(c.id), ...buttonName(c), children: buttonFace(c) }, c.id))) }));
}
