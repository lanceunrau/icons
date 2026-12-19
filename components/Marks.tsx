// ============================================================================
//  Marks on an icon: not drawn in this theme, Lucide copy, stand-in
// ============================================================================

import type { Marks as MarkSet } from "@/lib/library";

export function Marks({ marks, long = false }: { marks: MarkSet; long?: boolean }) {
	if (!marks.notDrawn && !marks.lucide && !marks.standIn) return null;
	return (
		<span className={long ? "marks long" : "marks"}>
			{marks.notDrawn && (
				<span className="mark not-drawn" title="Not drawn in this theme yet: shows the Modern shape">
					{long ? "Not drawn yet" : ""}
				</span>
			)}
			{marks.standIn && (
				<span className="mark stand-in" title="Stand-in: the Modern drawing shows a different thing">
					{long ? "Stand-in" : "S"}
				</span>
			)}
			{marks.lucide && (
				<span className="mark lucide" title="Modern drawing copied from Lucide (ISC)">
					{long ? "From Lucide" : "L"}
				</span>
			)}
		</span>
	);
}
