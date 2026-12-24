import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { Icon } from "../react.js";
export function Button({ kind = "secondary", small, icon, pressed, className, children, ...rest }) {
    const classes = ["btn", kind !== "secondary" && `btn--${kind}`, small && "btn--small", className].filter(Boolean).join(" ");
    return (_jsxs("button", { type: "button", "aria-pressed": pressed, ...rest, className: classes, children: [icon && (_jsxs(_Fragment, { children: [_jsx(Icon, { name: icon, size: 15 }), _jsx("span", { className: "btn__divider", "aria-hidden": "true" })] })), children] }));
}
export function IconButton({ icon, label, size = 18, className, ...rest }) {
    return (_jsx("button", { type: "button", "aria-label": label, title: label, ...rest, className: className ? `icon-btn ${className}` : "icon-btn", children: _jsx(Icon, { name: icon, size: size }) }));
}
