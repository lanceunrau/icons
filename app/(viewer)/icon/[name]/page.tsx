// ============================================================================
//  One icon: /icon/<name>, generated for every name at build time
// ----------------------------------------------------------------------------
//  The viewer layout reads the name from the URL and opens the sidebar; this
//  page only gives each icon its own title and a 404 for unknown names.
// ============================================================================

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { iconNames, manifest } from "@/lib/library";

export const dynamicParams = false;

export function generateStaticParams() {
	return iconNames.map((name) => ({ name }));
}

type Props = { params: Promise<{ name: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { name } = await params;
	const entry = manifest.icons[name];
	return { title: entry ? `${entry.label} (${name})` : name };
}

export default async function IconPage({ params }: Props) {
	const { name } = await params;
	if (!manifest.icons[name]) notFound();
	return null;
}
