// ============================================================================
//  ESLint: Next.js rules (Core Web Vitals + TypeScript)
// ============================================================================

import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
	...nextVitals,
	...nextTs,

	// ---- Built and generated files ----
	globalIgnores([".next/**", "out/**", "dist/**", "package/src/generated/**", "next-env.d.ts"]),
]);
