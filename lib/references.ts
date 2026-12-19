// ============================================================================
//  Other icon libraries, for the footer's reference section
// ----------------------------------------------------------------------------
//  Links only: nothing from these sets is copied into this library except
//  Lucide (see icons/LICENSE-lucide.txt). Licences checked December 2026
//  against each project's site and its npm package. Re-check before relying
//  on one; licences change (Remix Icon changed its own in 2026).
// ============================================================================

export interface Reference {
	name: string;
	url: string;
	licence: string;
	/** Free to use in commercial projects */
	commercial: boolean;
	/** Free to modify and redistribute changed versions */
	modify: boolean;
	note: string;
}

// ---- Open source, permissive: commercial use and changes allowed ----
export const REFERENCES: Reference[] = [
	{ name: "Lucide", url: "https://lucide.dev", licence: "ISC", commercial: true, modify: true, note: "Keep the licence notice. Used here for some Modern drawings." },
	{ name: "Feather", url: "https://feathericons.com", licence: "MIT", commercial: true, modify: true, note: "The set Lucide grew from. Keep the licence notice." },
	{ name: "Heroicons", url: "https://heroicons.com", licence: "MIT", commercial: true, modify: true, note: "From the Tailwind CSS team." },
	{ name: "Phosphor", url: "https://phosphoricons.com", licence: "MIT", commercial: true, modify: true, note: "Several weights, from thin to duotone." },
	{ name: "Tabler Icons", url: "https://tabler.io/icons", licence: "MIT", commercial: true, modify: true, note: "Large stroke set on a 24px grid." },
	{ name: "Bootstrap Icons", url: "https://icons.getbootstrap.com", licence: "MIT", commercial: true, modify: true, note: "Works without Bootstrap." },
	{ name: "Iconoir", url: "https://iconoir.com", licence: "MIT", commercial: true, modify: true, note: "Line icons, 1.5px stroke." },
	{ name: "Fluent UI System Icons", url: "https://github.com/microsoft/fluentui-system-icons", licence: "MIT", commercial: true, modify: true, note: "Microsoft's icons: a natural match for WPF apps." },
	{ name: "Material Symbols", url: "https://fonts.google.com/icons", licence: "Apache 2.0", commercial: true, modify: true, note: "Google's. Attribution appreciated, not required." },
	{ name: "Material Design Icons", url: "https://pictogrammers.com/library/mdi/", licence: "Apache 2.0", commercial: true, modify: true, note: "Community set by Pictogrammers." },
	{ name: "Octicons", url: "https://primer.style/octicons", licence: "MIT", commercial: true, modify: true, note: "GitHub's icons. The GitHub logos are trademarks." },
	{ name: "Radix Icons", url: "https://www.radix-ui.com/icons", licence: "MIT", commercial: true, modify: true, note: "Small 15px set." },
	{ name: "Ionicons", url: "https://ionic.io/ionicons", licence: "MIT", commercial: true, modify: true, note: "Outline, filled and sharp styles." },
	{ name: "Pixelarticons", url: "https://pixelarticons.com", licence: "MIT (free set)", commercial: true, modify: true, note: "Pixel-art UI icons. The Pro set is paid." },
	{ name: "Font Awesome Free", url: "https://fontawesome.com/license/free", licence: "CC BY 4.0 icons, OFL fonts, MIT code", commercial: true, modify: true, note: "Keep its attribution comments. Pro icons need a paid licence; brand icons are trademarks." },
	{ name: "Game-icons.net", url: "https://game-icons.net", licence: "CC BY 3.0", commercial: true, modify: true, note: "Fantasy and game icons. Credit each icon's author." },
	{ name: "Simple Icons", url: "https://simpleicons.org", licence: "CC0", commercial: true, modify: true, note: "Brand logos: the marks themselves are their owners' trademarks." },
	{ name: "Remix Icon", url: "https://remixicon.com", licence: "Remix Icon License v1.0", commercial: true, modify: false, note: "Its own licence since 2026: free commercial use per its README, but Fedora treats it as unclear. Read it first." },
];
