# Icons

The shared icon library for Warden, Loadout, Monitor and Quire. Every icon has
one name (`sword`, `bell`, `chevron-right`), and each **theme** draws that name
in its own style. An app picks a theme and every icon follows it.

Viewer: **[icons.lanceunrau.com](https://icons.lanceunrau.com)**. Icons are shown
in one section per group; the theme tabs at the top redraw every icon, and a
switch in the header picks light or dark. Clicking an icon opens it in a
right-hand sidebar (its own shareable URL, `/icon/<name>`) to compare it across
themes, preview sizes, copy it or download it. The footer lists other icon
libraries and their licences, for reference.

| Theme | id | Grid | Stroke | Drawn by | When it hasn't drawn an icon |
| --- | --- | --- | --- | --- | --- |
| Modern | `modern` (`smooth` works too) | 24×24 | 1.75, round | every icon | never: Modern is the base set |
| Classic | `classic` (`elegant` works too) | 24×24 | 1.2, round | a few | Modern shape at 1.2 |
| Pixel | `pixel` | 12×12 pixel grid, drawn at 24×24 | flat fill | most icons | Modern shape at 2.4, square caps, crisp edges |
| Weird | `weird` | 24×24 | rough solid fill with cut-out details (petroglyph style) | every icon | Modern shape at 2 |

Warden, Loadout and Monitor use Modern. Quire offers all four.

---

## Using it

### Ids

- A plain id follows the app's theme: `sword`.
- A pinned id always uses one theme: `pixel:sword` (same format Quire already stores).
- Aliases keep old ids working: `feather` draws `quill`, `settings` draws `cog`.
  They're listed in `dist/manifest.json` under `aliases`.
- An unknown id draws the fallback icon, `apps`.

### Plain files (any app, no Node needed)

Everything in `dist/` is committed, so you can take files straight from GitHub:

| File | What it is |
| --- | --- |
| `dist/manifest.json` | Every icon: label, group, aliases, tags, source, and which themes draw it; plus each theme's settings |
| `dist/<theme>/<name>.svg` | One SVG per icon per theme, `currentColor`, fallbacks included |
| `dist/<theme>/sprite.svg` | Every icon as `<symbol id="<name>">` |
| `dist/xaml/<theme>.xaml` | WPF ResourceDictionary |

Sprite use: `<svg width="24" height="24"><use href="/icons/modern/sprite.svg#sword"/></svg>`.
Sprites hold canonical names only, so resolve aliases with the manifest first.

### The package (TypeScript, no dependencies)

```sh
npm i github:lanceunrau/icons#master   # or a release tag such as #v0.1.0, once tagged
```

```ts
import { resolveIcon, iconSvg, canonicalName, manifest } from "@lanceunrau/icons";

iconSvg("sword", "pixel", 20);            // "<svg ...>...</svg>"
const icon = resolveIcon("pixel:feather"); // { name: "quill", theme: "pixel", drawn: true, svg, attrs, body, ... }
canonicalName("settings");                // "cog"
```

React (React is an optional peer dependency):

```tsx
import { Icon } from "@lanceunrau/icons/react";

<Icon name="sword" theme={theme} size={20} />
```

### Warden (Tauri)

Warden uses Modern only. Either import from the package and set the SVG markup
(`iconSvg(name, "modern")`), or copy `dist/modern/` into the front-end's assets
at build time and load `<name>.svg` as today. `dist/manifest.json` replaces
`icons.json`: groups, labels, aliases and the fallback are all there.

### Quire (Next.js)

Use `<Icon>` from `@lanceunrau/icons/react` with Quire's effective theme (the
saved global choice, or the project's override) as `theme`. Stored ids like
`pixel:sword` and `smooth:sword` resolve unchanged. Interface icons can use the
same component, so the CSS restyling in `_icons.less` is no longer needed.

### Loadout and Monitor (WPF)

Define an `IconBrush` resource (your text colour), then merge the theme's
dictionary in `App.xaml`:

```xml
<ResourceDictionary.MergedDictionaries>
  <ResourceDictionary Source="Icons/modern.xaml"/>
</ResourceDictionary.MergedDictionaries>
```

Each icon comes two ways:

```xml
<!-- DrawingImage: painted with IconBrush, sized by the Image -->
<Image Source="{StaticResource icon.sword.image}" Width="16" Height="16"/>

<!-- Geometry: you choose the brush and stroke -->
<Path Data="{StaticResource icon.sword}" Stroke="{DynamicResource TextPrimary}"
      StrokeThickness="{StaticResource icon.stroke}" StrokeStartLineCap="Round"
      StrokeEndLineCap="Round" StrokeLineJoin="Round" Stretch="None"/>
```

`icon.<name>.image` keeps filled details (a bird's eye, the dots in `more`),
pixel art and Weird's solid shapes; the `Geometry` holds the stroked parts only. Brand logos aren't in
the XAML; use their SVGs.

---

## Adding and changing icons

The sources are in `icons/`. Run `npm run icons` after any change: it checks
everything, fails with a list of problems if something is wrong, and rewrites
`dist/`. Commit `dist/` with your change.

### Add an icon

1. Pick a name: lowercase kebab-case, naming the object (`hourglass`, not `timer-tab`).
   Search the viewer first, including aliases.
2. Draw the Modern version: `icons/modern/<name>.svg`, 24×24 viewBox,
   `stroke="currentColor"`, `stroke-width="1.75"`, round caps and joins, no fill
   (a small filled detail can use `fill="currentColor" stroke="none"`). Copy any
   existing file as a template.
3. Add it to `icons/manifest.yaml` with a `label` and `group`, plus `aliases`
   and `tags` if useful.
4. `npm run icons`, then check it in the viewer (`npm run dev`).

### Draw an icon for another theme

Add a file with the same name to that theme's folder:

- Classic: `icons/classic/<name>.svg`, 24×24, stroke 1.2, round caps.
- Weird: `icons/weird/<name>.svg`, 24×24, a solid silhouette in `currentColor`
  with details cut out as holes (wind holes the opposite way, so they show
  under the nonzero fill rule). Keep cut-outs at least 1.5 units wide so they
  read at 16px. The first set was traced from the Modern shapes and roughened;
  a traced file whose Modern shape came from Lucide keeps a Lucide note at the
  top. Hand-drawn replacements are welcome: drop the note when nothing of the
  Lucide shape is left.
- Pixel: `icons/pixel/<name>.txt`, 12 rows of 12 characters, `#` for a filled
  pixel and `.` for empty. Each pixel is drawn 2×2 on the 24 grid, flat, one
  colour, with a 1-pixel outline style like the rest of the set.

The manifest needs no change: which themes draw an icon is read from the files.

### Replace a Lucide copy or a stand-in

About 100 Modern drawings are copies of Lucide icons (the viewer marks them
**L**), and some are **stand-ins** that show a different thing (`bat` shows a
moon). To make one yours, overwrite `icons/modern/<name>.svg` with your drawing
(delete the Lucide comment at its top) and remove `lucide:` and `standIn:` from
its manifest entry. The viewer's filter lists every one left.

### Rename an icon

Rename its files in every theme folder and its manifest key, and add the old
name to `aliases` so apps that stored it keep working.

### Add a theme

1. Add it to `icons/themes.yaml`: `id`, `name`, `subtitle`, `kind` (`line` or
   `pixel`), grid, stroke and caps, and a `fallback` (the stroke etc. used to
   draw Modern shapes for icons it hasn't drawn).
2. Create `icons/<id>/` and draw icons into it. It can start empty: every icon
   falls back to Modern.
3. `npm run icons`. The package, sprites, XAML and viewer pick it up.

---

## Development

```sh
npm install
npm run dev        # icon build, then the viewer at localhost:3000
npm run check      # icon build, typecheck, lint, next build: run before pushing
```

Layout:

```
icons/           sources: themes.yaml, manifest.yaml, one folder per theme
scripts/         build-icons.ts (sources -> dist/ and package/src/generated/)
package/src/     the TypeScript package (compiled to dist/package/)
app/, components/, lib/   the viewer (Next.js App Router)
dist/            built files, committed
```

The viewer deploys on Vercel with the Next.js preset; `prebuild` runs the icon
build, so the site always shows the current sources.

## Licences

The icons drawn for these apps are Lance Unrau's. Modern drawings marked as
from Lucide are copied from [Lucide](https://lucide.dev) under the ISC licence;
its notice is in `icons/LICENSE-lucide.txt` and ships in `dist/`. No other
icon set is used.
