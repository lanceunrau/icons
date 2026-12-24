# Working on Foundry

The shared visual library for Lance's apps: the icons (Warden, Loadout, Monitor
and Quire), the control tokens and the basic controls, plus the site that shows
them at foundry.lanceunrau.com. A solo project; these rules are for any Claude session.

## Git

- Push straight to `master`. No pull requests.
- Before every push run `npm run check` (icon build, typecheck, lint,
  `next build`) and fix what fails. Commit the rebuilt `dist/` and
  `package/src/generated/` with the source change that produced them.

## Icons

- One name per icon, lowercase kebab-case, naming the object. Every theme draws
  the same names. Never reuse a name for a different thing; rename by adding the
  old name to `aliases`, so ids apps have stored keep working.
- Every icon needs a Modern drawing (`icons/modern/<name>.svg`, 24×24, stroke
  1.75, round caps, `currentColor`). Other themes are optional: a missing one
  falls back to the Modern shape at that theme's fallback stroke.
- Pixel art stays as editable 12×12 text grids (`#` filled, `.` empty). Never
  commit pixel art as SVG.
- Weird icons are solid silhouettes with cut-out holes (`fill`, nonzero rule),
  not strokes.
- Which themes draw an icon is read from the files, never written in the
  manifest.
- Don't edit `dist/` or `package/src/generated/` by hand: `npm run icons`
  writes them.

## Tokens and controls

- `ui/tokens.css` holds the sizes, corners, outlines, colors and type;
  `ui/controls.css` styles the controls; `package/src/controls/` has the React
  components. Sizes, corners and outlines follow `ui/` in `lanceunrau/dotfiles`:
  change the rule there first. Where a rule is marked **Open**, ask Lance.
- One component per kind of control. The Controls page shows the real ones, so
  don't draw a copy for it.
- A token has a mouse and a touch value only where the rules give two. Keep the
  two touch blocks in `ui/tokens.css` the same.

## Third-party shapes

- Lucide is third party (ISC). Any shape copied from Lucide keeps the Lucide
  comment at the top of its file and a `lucide:` field in the manifest, and
  `icons/LICENSE-lucide.txt` stays in the repo and in `dist/`.
- Don't copy shapes from any other icon set, and don't add brand marks of
  other companies.

## Other repos

- Don't change Warden, Quire, Loadout or Monitor from a session working here
  unless asked. Switching an app over to this library is its own task.

## Code style

- Real tabs, shown 2 columns wide (`.editorconfig`); spaces only in YAML.
- A comment banner before each major section, like the existing files:
  `// ====` banners for sections, `// ----` for subsections, `// ---- x ----`
  for small blocks.
- The viewer is static: no environment variables, no server code, and every
  page prerendered. `engines.node` stays at the Node version Vercel builds with
  (26.x).
