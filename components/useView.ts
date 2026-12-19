"use client";

// ============================================================================
//  View settings (theme, size, colour), read from and written to the URL
// ============================================================================

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { readView, viewQuery, type ViewSettings } from "@/lib/library";

const NO_KEYS: string[] = [];

/** extraKeys: other query keys the page keeps (pass a constant array) */
export function useView(extraKeys: string[] = NO_KEYS) {
	const params = useSearchParams();
	const router = useRouter();
	const pathname = usePathname();
	const view = useMemo(() => readView(params), [params]);
	const extra = useMemo(
		() => Object.fromEntries(extraKeys.map((k) => [k, params.get(k) ?? ""])),
		[params, extraKeys],
	);

	// ---- Replace the URL, so a copied link shows what you see ----
	const update = useCallback(
		(next: Partial<ViewSettings>, nextExtra: Record<string, string> = {}) => {
			const query = viewQuery({ ...view, ...next }, { ...extra, ...nextExtra });
			router.replace(`${pathname}${query}`, { scroll: false });
		},
		[view, extra, router, pathname],
	);

	return { view, extra, update };
}
