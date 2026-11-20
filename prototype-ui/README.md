# Subway Builder prototype UI (1.7.22)

A standalone export of the **18 components in `SubwayBuilderAPI.components`**, their UI dependencies, the supplied game stylesheet, and eight TeX Gyre font files. Runs in a browser without Electron, a running game, or game state.

## Try the gallery

Copy this entire folder anywhere. With Node.js 18+ installed:

```sh
cd prototype-ui
npm run dev
```

Open **http://127.0.0.1:5173**. No `npm install` or internet connection is needed. `PORT=8080 npm run dev` changes the port (Bash). You can also serve this directory with any static web server. Use HTTP; browsers restrict ES modules opened with `file://`.

The gallery includes light/dark mode, buttons, badges, editable inputs, a switch, a slider with commit events, progress, tooltips, and subway sign buttons. Edit `example/demo.js` to prototype a screen. It uses `React.createElement` to avoid a JSX build step; the import map in `index.html` supplies the extracted React 18.3.1 runtime.

## Use in an existing React project

Use React **18.3.1** and React DOM **18.3.1** for the closest match. The UI imports your project's React; the `vendor` runtime is only for the no-install gallery. Do not load both React runtimes into one app.

Install the copied folder as a local package, or copy `src`, `styles`, and `fonts` together into your project:

```sh
npm install /absolute/path/to/prototype-ui
```

```jsx
import { useState } from 'react';
import {
  Card, CardHeader, CardTitle, CardContent,
  Label, Input, Switch, Slider, Progress, Button,
} from 'subway-builder-prototype-ui';
import 'subway-builder-prototype-ui/styles.css';

export default function RouteSettings() {
  const [name, setName] = useState('Central Line');
  const [enabled, setEnabled] = useState(true);
  const [allocation, setAllocation] = useState([40]);
  return (
    <Card>
      <CardHeader><CardTitle>Route settings</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <Label htmlFor="name">Name</Label>
        <Input id="name" value={name} onChange={e => setName(e.target.value)} />
        <Label htmlFor="enabled">Service enabled</Label>
        <Switch id="enabled" checked={enabled} onCheckedChange={setEnabled} />
        <Slider aria-label="Allocation" value={allocation} onValueChange={setAllocation} />
        <Progress aria-label="Allocation" value={allocation[0]} />
        <Button onClick={() => console.log({name, enabled, allocation})}>Apply</Button>
      </CardContent>
    </Card>
  );
}
```

`components` is also exported as an object with the same keys as the game's registry:

```js
import { components } from 'subway-builder-prototype-ui';
const { Button, Input } = components;
```

## Component reference

Ordinary DOM props and refs are forwarded by the primitive wrappers. `SubwayButton` and `MainMenuButton` accept the specific sign props below.

| Export | Usage / notable props |
| --- | --- |
| `Button` | `variant`: `default`, `destructive`, `outline`, `secondary`, `ghost`, `link`. `size`: `default`, `sm`, `lg`, `icon`. `asChild` styles a single child element; `silent` is accepted but audio is inactive. |
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent` | Compose a bordered panel. Header/content have 24px padding. Title renders an `h3`. |
| `Input` | Native input props, plus `prefix` / `suffix` nodes (e.g. `$`, `per trip`). Ref targets the input; with affixes, `className` primarily styles its wrapper. |
| `Label` | `htmlFor` associates it with a control's `id`. |
| `Badge` | `variant`: `default`, `secondary`, `destructive`, `outline`. |
| `Progress` | `value` from 0 to 100. Add an accessible label. The original indicator calculation assumes `max=100`. |
| `Slider` | A native range input. Controlled `value={[40]}`, `min`, `max`, `step`, `disabled`. `onValueChange([value])` while moving; `onValueCommit([value])` on pointer release/cancel, key-up, or blur when changed. Use `min < max`. Only the first value is used. |
| `Switch` | Controlled `checked`, `onCheckedChange(boolean)`, or `defaultChecked`; supports `disabled`, `id`, `name`, `value`. |
| `TooltipProvider`, `Tooltip`, `TooltipTrigger`, `TooltipContent` | Compose as below. Provider supports `delayDuration`; content supports `side`, `align`, `sideOffset` (default 4). |
| `SubwayButton` | `text`, `sideText`, `onClick`; `variant="exit"` highlights the main text. `size`: `default`, `lg`, `4xl`. `reverseArrow`, `arrowBearing` in degrees, `className`. |
| `MainMenuButton` | `text`, `onClick`, `arrowBearing` (default 45). Full-width large sign with reversed arrow placement. |

`TooltipPortal` is an additional convenience export (outside the game's 18-component registry). It keeps tooltips outside clipped containers:

```jsx
<TooltipProvider delayDuration={200}>
  <Tooltip>
    <TooltipTrigger asChild><Button variant="outline">Details</Button></TooltipTrigger>
    <TooltipPortal><TooltipContent side="top">Route information</TooltipContent></TooltipPortal>
  </Tooltip>
</TooltipProvider>
```

Import the five tooltip-related names and `Button` from the package. `TooltipContent` does not create a portal automatically, matching the game wrapper.

## Styling and fonts

`styles/game.css` preserves the supplied compiled CSS, including Tailwind reset/utilities, theme tokens, typography, animations, and game-specific selectors. Its only change is moving the two Google Fonts imports into optional `styles/google-fonts.css` so the default demo makes no network requests. Font URLs retain their relative `../fonts/tex-gyre/…` paths.

- Add `dark` to `<html>` for dark mode; remove it for light mode. Using `<html>` also themes portaled tooltips.
- Colors are HSL channel values. For example: `document.documentElement.style.setProperty('--primary', '210 90% 45%')`. Set `--primary-foreground` appropriately as well.
- Common tokens: `--background`, `--foreground`, `--primary`, `--secondary`, `--accent`, `--muted`, `--destructive`, `--card`, `--popover`, their `-foreground` counterparts, `--border`, `--input`, `--ring`, and `--radius`.
- `styles/tokens.css` contains just the original light/dark token declarations for other prototyping tools. It does not style components by itself.
- Local classes `font-tex-gyre` and `font-tex-gyre-cn` select bundled TeX Gyre Heros and its condensed family. Regular, italic, bold, and bold italic are included. The gallery explicitly uses TeX Gyre Heros.
- The game's default sans/mono families reference **Inter** and **Roboto Mono**. Those font files were not supplied; offline they use the CSS's system fallbacks. Optionally import `styles/google-fonts.css` before `styles.css` to fetch them online.
- `cn`, `buttonVariants`, and `badgeVariants` are additional exports for composing matching styles.

This is precompiled Tailwind CSS: existing utility classes work, but arbitrary new utilities are not generated. Add custom CSS, as `example/demo.css` does, or integrate your own Tailwind build. The game stylesheet has global resets and selectors; use a dedicated prototype page or iframe when embedding it in a differently styled application.

## Scope and verification

Audio and controller focus are replaced with inert adapters. Browser keyboard focus works through native controls. The sign's original clickable `div` is now a native `button`, and `Progress` forwards its value to the accessibility primitive. See `PROVENANCE.md` for exact changes and source locations.

This export covers `SubwayBuilderAPI.components`. It does not implement simulation APIs, mod placement/registration helpers, charts, map rendering, or the separate icon namespace. Use mock data and your own state for prototypes.

Run `npm test` for eight checks covering exports/rendering, button callbacks/variants, input affixes/refs, slider change/commit events, progress semantics, switch state, sign buttons, and CSS/font integrity. These checks use a lightweight hook renderer, not a browser; they do not verify DOM effects, tooltip positioning, or visual fidelity. Browser/server execution was blocked by the extraction environment's sandbox, so inspect the gallery locally before relying on pixel accuracy.

To regenerate from the original source files in the parent folder, use Node.js 24 and `npm run extract` (uses Node's internal Acorn parser). Normal use needs neither the source bundles nor regeneration.
