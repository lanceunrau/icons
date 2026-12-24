// ============================================================================
//  Viewer layout: the grid stays mounted while icons open in the sidebar
// ----------------------------------------------------------------------------
//  "/" and "/icon/<name>" share this layout, so opening an icon only changes
//  the URL: the grid keeps its scroll position and the sidebar slides in.
// ============================================================================

import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Viewer } from "@/components/Viewer";

export default function ViewerLayout({ children }: { children: React.ReactNode }) {
	return (
		<>
			<Suspense>
				<Viewer />
			</Suspense>
			{children}
			<Footer />
		</>
	);
}
