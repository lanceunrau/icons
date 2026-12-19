import { jsx as _jsx } from "react/jsx-runtime";
import { resolveIcon } from "./index.js";
// ----------------------------------------------------------------------------
//  SVG attribute names -> React prop names
// ----------------------------------------------------------------------------
function toReactProps(attrs) {
    const out = {};
    for (const [k, v] of Object.entries(attrs)) {
        out[k.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = v;
    }
    return out;
}
// ----------------------------------------------------------------------------
//  Component
// ----------------------------------------------------------------------------
export function Icon({ name, theme, size = 24, className, style, title }) {
    const icon = resolveIcon(name, theme);
    const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true };
    return (_jsx("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, ...toReactProps(icon.attrs), ...a11y, className: className, style: style, "data-icon": icon.name, "data-drawn": icon.drawn ? undefined : "false", dangerouslySetInnerHTML: { __html: icon.body } }));
}
