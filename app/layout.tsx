// ============================================================================
//  Root layout
// ============================================================================

import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
	title: { default: "Icons", template: "%s · Icons" },
	description: "Lance's shared icon library: one set of names, drawn by four themes.",
	metadataBase: new URL("https://icons.lanceunrau.com"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en">
			<body>
				<header className="site-header">
					<Link href="/" className="site-title">
						Icons
					</Link>
					<a className="site-link" href="https://github.com/lanceunrau/icons">
						GitHub
					</a>
				</header>
				<main>{children}</main>
			</body>
		</html>
	);
}
