// ============================================================================
//  404
// ============================================================================

import Link from "next/link";

export default function NotFound() {
	return (
		<div className="empty">
			<p>No icon by that name.</p>
			<Link href="/">All icons</Link>
		</div>
	);
}
