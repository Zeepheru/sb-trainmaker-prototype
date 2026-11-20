# Source and adaptation notes

Input files: `../index-Da91s8LW.js`, `../main-B7bdCFTl.css`, and `../fonts/`. `GameMain.js` was inspected; the standard public component registry and all selected components are defined in the index bundle.

Source locations in `index-Da91s8LW.js`:

| Source line | Definition |
| --- | --- |
| 197437 | `createModdingAPI()` public `components` registry: 18 entries |
| 191405 | Badge variants and wrapper |
| 191423 | Button variants, Button, Card family, Input |
| 191557 | Label wrapper (`Label$1` internally) |
| 191646 | Progress wrapper |
| 191662 | Slider wrapper (native range, array-valued callback API) |
| 191943 | Switch wrapper |
| 194613 | Tooltip aliases and TooltipContent wrapper |
| 195202 | Custom subway Arrow SVG |
| 195821 | SubwayButton |
| 195944 | MainMenuButton |
| 133455 | `cn$1` (`twMerge(clsx(...))`) |
| 129462 | UI timing, including the 75ms arrow transition |

`src/index.js` includes the selected declarations and their transitive UI dependencies, including bundled Radix primitives, Floating UI positioning, class variance handling, clsx, and Tailwind merge. It uses standard React imports and never imports the game bundles. `vendor/runtime.js` separately contains the original bundle's React 18.3.1, React DOM and scheduler dependency closure for no-install use through the demo's import map.

Changes from source:

1. Replace `useUISounds` with no-op hover/click callbacks. No audio assets or game settings are needed.
2. Replace controller `useFocusable` with a no-op adapter. Native browser focus is used.
3. Render SubwayButton's outer element as `button type="button"` instead of a clickable `div`, enabling Tab/Enter/Space without game controller services. Its click handler tolerates an omitted callback.
4. Forward Progress's `value` to its underlying accessibility primitive. The original wrapper only used it for the visual transform.
5. Rewrite MainMenuButton's obfuscated class lookup as the decoded literal `w-full h-fit`; preserve its original defaults and props.
6. Export standard names, `components`, `TooltipPortal`, `cn`, and the two variant helpers. Omit unrelated game services and module startup code.
7. Preserve supplied CSS except its remote Google Fonts imports, moved to `styles/google-fonts.css`. Copy font bytes unchanged. `styles/tokens.css` is a subset of the same CSS. Demo layout/focus styles are separate in `example/demo.css`.

The extraction script parses declarations without importing or executing the game. Its only evaluated source is the isolated obfuscated string table/decoder/rotation needed to recover MainMenuButton's class name. It does not execute game initialization, licensing checks, or Electron integrations.

The original files are untouched. This is an unofficial local extraction for prototyping. No new license is assigned to the game code or supplied font assets. Embedded third-party notices available in the input bundle are reproduced in `THIRD_PARTY_NOTICES.txt`; original dependency and font license files were not included with the supplied inputs.
