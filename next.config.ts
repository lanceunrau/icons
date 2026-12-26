// ============================================================================
//  Next.js config for the site (foundry.lanceunrau.com)
// ----------------------------------------------------------------------------
//  Every page is static. Aliases redirect to their icon's page, read from the
//  manifest that `npm run icons` writes before every build.
// ============================================================================

import type { NextConfig } from "next";
import manifest from "./dist/manifest.json" with { type: "json" };

const nextConfig: NextConfig = {
	async redirects() {
		return [
			// ---- The site's old address ----
			{
				source: "/:path*",
				has: [{ type: "host" as const, value: "icons.lanceunrau.com" }],
				destination: "https://foundry.lanceunrau.com/:path*",
				permanent: true,
			},

			// ---- /icon/feather -> /icon/quill ----
			...Object.entries(manifest.aliases).map(([alias, name]) => ({
				source: `/icon/${alias}`,
				destination: `/icon/${name}`,
				permanent: false,
			})),
		];
	},
};

export default nextConfig;
