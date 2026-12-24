// ============================================================================
//  Tokens for the Controls and Colors and type pages
// ----------------------------------------------------------------------------
//  Read from ui/tokens.css while the pages are prerendered, so what they list
//  is always what the file says.
// ============================================================================

import { readFileSync } from "node:fs";
import { join } from "node:path";

const css = readFileSync(join(process.cwd(), "ui", "tokens.css"), "utf8");

/** Every value a token is given, in file order (touch values come second) */
function valuesOf(name: string): string[] {
	const found = [...css.matchAll(new RegExp(`^\\t+${name}: (.+);$`, "gm"))].map((m) => m[1]);
	if (!found.length) throw new Error(`ui/tokens.css has no ${name}`);
	return found;
}

/** A size with one value, or its mouse and touch values */
export function sizeOf(name: string): { mouse: string; touch: string } {
	const [mouse, touch = mouse] = valuesOf(name);
	return { mouse, touch };
}

/** Every colour written as light-dark(light, dark), with both values */
export const colorTokens = [...css.matchAll(/^\t(--[\w-]+): light-dark\((#\w+|rgb\([^)]*\)), (#\w+|rgb\([^)]*\))\);$/gm)].map(
	([, name, light, dark]) => ({ name, light, dark }),
);
