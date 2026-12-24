// ============================================================================
//  Next.js config for the site (foundry.lanceunrau.com)
// ----------------------------------------------------------------------------
//  Every page is static. Aliases redirect to their icon's page, read from the
//  manifest that `npm run icons` writes before every build.
// ============================================================================

import type { NextConfig } from "next";
import manifest from "./dist/manifest.json" with { type: "json" };

const nextConfig: NextConfig = {
	// ---- /icon/feather -> /icon/quill ----
	async redirects() {
		return Object.entries(manifest.aliases).map(([alias, name]) => ({
			source: `/icon/${alias}`,
			destination: `/icon/${name}`,
			permanent: false,
		}));
	},
};

export default nextConfig;
