# Prompt Keeper Visual Design

Status: **active**
Selected direction: **Raycast — Command Dark**
Source study: [`design/ui-schemes/scheme-02-raycast.html`](../design/ui-schemes/scheme-02-raycast.html)

This document is the visual source of truth for the renderer. `docs/frontend-design.md` owns renderer architecture; this file owns the visual language, semantic tokens, component rules, and page-level application.

## 1. Design intent

Prompt Keeper should feel like a desktop command deck, not a marketing site and not a generic SaaS dashboard.

- **Near-black canvas, hairline structure.** Depth comes from surface values and 1px borders, not large shadows or gradients.
- **One inverted primary action.** On dark surfaces the primary action is white with black text. On light surfaces it flips to black with white text.
- **Color is a signal, not decoration.** Blue, green, yellow, and red mark selection, sync state, and category. They stay saturated but small.
- **Dense, keyboard-first, calm.** Rows are compact, metadata is monospaced, keycaps are visible, and nothing moves unless the user acts.
- **Dark is canonical.** The dark theme is the default and the reference implementation. The light theme is a derived high-contrast variant with the same hierarchy.

The interface should read as an extended product screenshot of a tool someone keeps open all day.

## 2. Color

### 2.1 Canonical dark theme

| Role | Value | Semantic token |
| --- | --- | --- |
| App canvas | `#07080a` | `--background` |
| Sidebar | `#0a0a0b` | `--sidebar` |
| Card / row surface | `#0d0d0d` | `--card` |
| Elevated surface | `#101111` | `--card-elevated` |
| Muted surface | `#151617` | `--muted` |
| Hairline | `#242728` | `--border` |
| Strong hairline | `#3a3d3f` | `--border-strong` |
| Input hairline | `#2b2e30` | `--input` |
| Primary text | `#f4f4f6` | `--foreground` |
| Body text | `#cdcdcd` | `--card-foreground` |
| Secondary text | `#9c9c9d` | `--muted-foreground` |
| Quiet text | `#6a6b6c` | text at reduced opacity |
| Inverted action | `#ffffff` | `--action` |
| On inverted action | `#000000` | `--action-foreground` |
| Action hover | `#e8e8e8` | `--action-hover` |
| Accent blue | `#57c1ff` | `--primary`, `--ring`, `--info` |
| Accent blue soft | `rgb(87 193 255 / 0.14)` | `--primary-soft`, `--info-soft` |
| Success | `#59d499` | `--success` |
| Success soft | `rgb(89 212 153 / 0.14)` | `--success-soft` |
| Warning | `#ffc533` | `--warning` |
| Warning soft | `rgb(255 197 51 / 0.14)` | `--warning-soft` |
| Danger | `#ff6161` | `--danger` |
| Danger soft | `rgb(255 97 97 / 0.14)` | `--danger-soft` |
| Brand gradient start | `#ff5757` | logo mark only |
| Brand gradient end | `#a1131a` | logo mark only |

Do not introduce a sixth accent hue. Blue is the interaction accent; green, yellow, and red are states.

### 2.2 Derived light theme

| Role | Value |
| --- | --- |
| App canvas | `#f7f7f8` |
| Sidebar | `#f2f2f4` |
| Card / row surface | `#ffffff` |
| Muted surface | `#efeff1` |
| Hairline | `#e4e4e7` |
| Strong hairline | `#c9c9ce` |
| Primary text | `#17181a` |
| Secondary text | `#6a6b6c` |
| Inverted action | `#17181a` |
| On inverted action | `#ffffff` |
| Accent blue | `#0a7cff` |
| Success | `#17864a` |
| Warning text | `#9a6700` |
| Danger | `#d92d20` |

The light theme is not a simple inversion. Keep the same contrast relationships: canvas is slightly tinted, cards are white, hairlines are visible, and the primary action is the darkest object on screen.

### 2.3 Semantic token contract

`src/renderer/index.css` is the implementation. Components must use semantic utilities, never raw values.

- `--background`, `--foreground` — app canvas and primary text.
- `--sidebar`, `--sidebar-border` — navigation rail.
- `--card`, `--card-elevated`, `--card-foreground` — rows, panels, editors, popovers.
- `--muted`, `--muted-foreground` — quiet surfaces and secondary text.
- `--border`, `--border-strong`, `--input` — hairlines and field edges.
- `--action`, `--action-foreground`, `--action-hover` — the single inverted primary action.
- `--primary`, `--primary-soft`, `--primary-foreground`, `--ring` — interaction accent, selection tint, focus.
- `--success`, `--warning`, `--danger`, `--info` and their `-soft` pairs — status only.
- `--danger-solid`, `--success-solid` — filled destructive / confirmation buttons.
- `--overlay`, `--shadow-card`, `--shadow-float`, `--shadow-popover` — elevation and scrim.

Status colors have exactly one meaning each. A badge must always include text or an icon; color alone is never the message.

## 3. Typography

- UI family: `Inter`, then platform sans (`SF Pro Text`, `Segoe UI`, system-ui). No webfont dependency.
- Technical family: platform monospace (`SF Mono`, `Menlo`, `Consolas`).
- Base UI size: 13px. Body copy: 12–14px. Metadata: 10–11px.
- Page title: 15px / 600. Detail title: 17px / 600. Modal title: 15px / 600.
- Section labels: 10px / 600, uppercase, `0.12em` tracking.
- Display tracking inside the app: `-0.02em` to `-0.03em`. Never use marketing display sizes.
- Paths, counts, versions, shortcuts, and code use the mono family. Counts use tabular numerals.
- Keycaps: 9px mono, 20px high, 5px radius, bevel shadow.

## 4. Spacing, shape, elevation

- Spacing unit: 4px. Common gaps: 6, 8, 10, 14, 16, 20, 24.
- Sidebar: 212–224px expanded, 60px icon rail below `xl`.
- List pane: 340–380px. Folder pane: 190–200px.
- Controls: 8px radius, 32–36px height.
- Cards, rows, panels: 10–12px radius.
- Badges: 5px radius. Pills and keycaps: 999px / 5px respectively.
- Modals: 12px radius.
- Elevation: `--shadow-card` is a hairline-level shadow or inset edge; `--shadow-float` is a deep black shadow for modals and floating panels. Rows never lift on hover.
- No decorative gradients except the Raycast-red brand mark. Status soft fills are flat tints.

## 5. Components

### App shell

- The sidebar uses `--sidebar` with a `--sidebar-border` hairline. The main canvas uses `--background`.
- The top bar sits on the canvas, not on a raised card. It is separated by a hairline.
- Page content uses surface cards on the canvas; do not stack card on card without a purpose.

### Brand mark

- 29–32px tile, 8px radius, Raycast-red gradient `#ff5757` to `#a1131a`, white spark glyph.
- A subtle 1px white inset and a red outer glow are allowed only on the mark.
- This is the only gradient in the product.

### Sidebar navigation

- Default item: transparent, `--muted-foreground`, 30–36px high.
- Active item: `--card` surface with an inset hairline, `--foreground` text, blue icon. No colored left bar.
- Counts: mono, 9–10px, muted pill. Active counts use `--muted`.
- The repository card is a small command-palette panel: card surface, hairline, mono path, green status.

### Top bar and search

- Search is the visual command palette entry point: card surface, hairline, 32–36px high, search icon, keycap hint.
- Focus raises the border and shows a blue ring. The dropdown is a card surface with a deep popover shadow.
- The repo chip is a card-surface pill with a status dot and badge.
- Theme control is a quiet icon button; it is not a primary action.

### Buttons

- Primary: `--action` fill with `--action-foreground` text. White on dark, black on light. One per view.
- Outline: card surface, hairline, text foreground; hover uses muted surface and strong hairline.
- Ghost: transparent, muted text; hover uses muted surface.
- Danger: `--danger-solid` fill with white text.
- No glows, gradients, or colored shadows on buttons. Active press scales to 0.985.

### Inputs, selects, switches, checkboxes

- Fields use card surface, `--input` border, 8px radius.
- Hover raises the border to `--border-strong`; focus uses a blue border and a 2px blue ring at low opacity.
- Switches and checked boxes use the blue accent. The thumb is white.
- Disabled fields use the muted surface and reduced opacity.

### Tabs

- Segmented tabs: card surface container, 8px inner radius, active segment on `--muted` with an inset hairline.
- Underline tabs: active label and 2px underline use the blue accent.
- Counts inside tabs are mono and muted.

### Lists and rows

- Rows use card surface plus a hairline. Selected rows use `--muted` or a slightly elevated card with a `--border-strong` edge and foreground text.
- Do not use a blue fill for a whole selected row. Blue belongs to the icon, focus ring, or small indicator.
- The list may use small colored icon tiles (blue / yellow / green / red) to create Raycast's category rhythm. Color never carries meaning without a label.
- Hover changes the border and surface only. No translate, scale, or shadow lift.
- Table view uses hairline row separators and a muted sticky header.

### Status and badges

- Soft tint background plus saturated text, 5px radius, 10–11px.
- Status badge includes a dot or icon and a short label: Synced, Local, Unpushed, Incoming, Conflict, Blocked.
- Never rely on color alone.

### Detail headers and editors

- Detail header: canvas/card surface, hairline bottom, title 17px, description 12px muted.
- Action row: one inverted primary action, then outline actions, then a quiet destructive action at the end.
- Prompt/contract bodies render in a card-surface block with a hairline and low inset shadow. Code blocks use the muted surface and mono type.
- Editor tabs, where present, use a card surface with a 2px accent top edge only for the active file.
- Markdown stays sanitized; no raw HTML.

### Modals, drawers, floating panels

- Modal: card surface, 12px radius, hairline, `--shadow-float`, dimmed blurred overlay.
- Header and footer are separated by hairlines. Footer actions are right aligned, primary last.
- Drawers slide from the right with the same surface rules.
- Operation panel and toasts are floating cards with a hairline and deep shadow.

### Empty, loading, error, confirmation

- Empty states use a flat icon tile on the muted surface, one clear title, one sentence, and one action.
- Skeleton blocks use the muted surface. No shimmer gradient.
- Errors use `--danger-soft` with `--danger` text and an explicit retry.
- Confirmations name the object and consequence; destructive confirmation is red-filled and last in the footer.

## 6. Page application

### Prompts

- Folder rail: card/sidebar surfaces, selected folder uses an elevated row, not a blue fill.
- Prompt cards: colored icon tile, title, description, mono excerpt block, tag badges, sync pill, usage/version metadata.
- Detail: primary copy action, outline edit/dispatch/history actions, dark prompt body card, folder path and repository path in mono.
- Table view: hairline separators and compact mono counts.

### Agent Instructions

- Contract list: selected contract uses an elevated surface with a strong hairline; scope and activation badges remain semantic.
- Detail: canon body in a card surface; projection and target cards use hairlines; compatibility status stays text-first.
- Projection preview: diff colors derive from success/danger; additions and deletions keep prefixes or icons.

### Skills

- File list and matrix stay dense; selected files use the elevated surface.
- Risk, source, and dispatch statuses use the four semantic colors; unsupported is text, not a color.
- Code and file previews use the mono stack and the muted surface.

### MCP

- Secret values remain redacted. The visual system must never expose a credential to make a screen look richer.
- Health, transport, and apply status use status badges with labels.
- Agent target rows use hairlines and checkboxes; selected targets use blue ring/soft tint, not a full blue fill.

### Sync

- No gradient hero. The repository header is a flat card with a surface icon tile, URL, branch, security status, and actions.
- Pending counts use warning; conflicts use danger; synced uses success.
- Changes, dispatch, and history keep table-like hairline structure.
- Nothing auto-commits, auto-pushes, or auto-writes; the visual hierarchy must keep review actions explicit.

### Settings

- Section cards use card surface and hairlines. Section icons sit in muted tiles.
- Theme cards show Dark, Light, System, with Dark first. Active selection uses a blue ring and soft tint.
- Save state is quiet; destructive reset/restore uses danger.
- Data paths and versions use mono.

### First run

- The welcome panel is a card on a blurred canvas. The brand tile uses the Raycast-red gradient; asset choices are flat cards with blue icons.
- The primary action is inverted; settings and dismiss are quieter.

## 7. Motion

- Small state changes: 120–200ms.
- Overlays: 200–250ms.
- Easing: ease-out entering, ease-in leaving.
- No list layout animation, parallax, floating hover, or decorative loops.
- All non-essential motion is disabled under `prefers-reduced-motion`.
- Progress uses determinate bars when totals are known; spinners otherwise.

## 8. Accessibility

- White-on-black and black-on-white primary actions must meet contrast in both themes.
- Blue accent is for large icons, borders, and focus; do not use it for long body text on dark.
- Status colors pair with text and never carry meaning alone.
- Focus rings use the blue accent with a visible offset.
- Keycap hints are decorative; every shortcut also has a textual label or tooltip.
- Do not rely on hover to reveal destructive actions.

## 9. Do and do not

Do:

- keep the canvas near-black in dark mode and near-white in light mode;
- use hairlines and surface values to separate regions;
- reserve the inverted action for the one action that matters;
- use blue for selection/focus and green/yellow/red for state;
- use mono for paths, versions, counts, and shortcuts;
- keep the brand mark as the only gradient.

Do not:

- return to indigo or violet as the primary accent;
- add glossy cards, colored glows, or large drop shadows to rows;
- use blue as a full-row selected background;
- add a fifth accent hue;
- use marketing display typography inside the workspace;
- introduce a second action color beside the inverted primary;
- hide destructive consequences behind unlabeled icons.

## 10. Implementation map

- `src/renderer/index.css` — semantic tokens, Tailwind theme mapping, base typography, keycap and surface utilities.
- `src/renderer/index.html` — initial `dark` class to avoid a light flash.
- `src/main/services/app.ts` — default theme preference is `dark`; existing saved preferences are preserved.
- `src/main/index.ts` — window background matches the effective theme before first paint.
- `src/renderer/components/layout/Sidebar.tsx` — red brand mark, sidebar surfaces, active nav.
- `src/renderer/components/layout/Topbar.tsx` — command-bar search, keycap, theme cycle, repo chip.
- `src/renderer/components/ui/primitives.tsx` — inverted primary button, outline/ghost states, keycaps, badges, empty states.
- `src/renderer/components/ui/tabs.tsx` — segmented and underline tabs.
- `src/renderer/components/ui/modal.tsx` — modal surface and footer.
- `src/renderer/features/prompts/PromptList.tsx` — prompt cards, icon tiles, selected state.
- `src/renderer/components/shared/FolderTree.tsx` — selected folder state.
- `src/renderer/features/sync/SyncCenter.tsx` — flat repository header.
- `src/renderer/app/FirstRun.tsx` — welcome surface and brand mark.

The design study remains at [`design/ui-schemes/`](../design/ui-schemes/README.md) for comparison. The application is the authority after this point.
