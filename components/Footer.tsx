// ============================================================================
//  Footer: reference section with other icon libraries and their licences
// ============================================================================

import { REFERENCES } from "@/lib/references";

export function Footer() {
	return (
		<footer className="site-footer">
			<h2>Other icon libraries</h2>
			<p className="footer-lead">
				For reference only: nothing here is copied into this library except Lucide. &ldquo;Open&rdquo; means free to use in commercial
				projects and to modify. Licences checked December 2026; read each one before you use it.
			</p>
			<table className="references">
				<thead>
					<tr>
						<th>Library</th>
						<th>Licence</th>
						<th>Commercial use</th>
						<th>Modify</th>
						<th>Notes</th>
					</tr>
				</thead>
				<tbody>
					{REFERENCES.map((r) => (
						<tr key={r.name}>
							<td>
								<a href={r.url} rel="noopener noreferrer" target="_blank">
									{r.name}
								</a>
								{r.commercial && r.modify && <span className="open-badge">Open</span>}
							</td>
							<td>{r.licence}</td>
							<td>{r.commercial ? "Yes" : "No"}</td>
							<td>{r.modify ? "Yes" : "Check"}</td>
							<td className="ref-note">{r.note}</td>
						</tr>
					))}
				</tbody>
			</table>
			<p className="footer-small">
				Icons drawn for Warden, Loadout, Monitor and Quire. Modern drawings marked L are from Lucide (ISC).{" "}
				<a href="https://github.com/lanceunrau/icons">Source on GitHub</a>.
			</p>
		</footer>
	);
}
