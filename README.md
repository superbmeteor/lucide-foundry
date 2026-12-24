# lucide-foundry

[Lucide](https://lucide.dev) icons, generated from Lucide's releases in two forms that draw the same icons: [pen.dev](https://pen.dev) component libraries for Pen files to import, and a [Swift package](#using-it-in-swift) for macOS and iOS apps. Keep a design and its app on the same release, and the app draws exactly what the design draws.

The Pen libraries are:

- `dist/lucide.lib.pen`: Lucide's icons, from `lucide-static`.
- `dist/lucide-lab.lib.pen`: Lucide's [lab](https://github.com/lucide-icons/lucide-lab) icons, from `@lucide/lab`. These are icons with unknown use cases that Lucide keeps out of its main set. Lab can use a name Lucide uses for a different drawing (lab's `layout-grid-plus` did until lab 0.14.0), so lab is a library of its own.

Each icon is a reusable 24 × 24 `path` component whose id is its Lucide name (`activity`, `circle-exclamation-point`), filled with the library's `icon` color variable (black). Recolor an icon by overriding its instance's fill. The icons are filled outlines of Lucide's 2-pt strokes, so their weight scales with their size. A Pen path keeps its stroke width in points, so a stroked icon would look lighter as it grows.

This is an unofficial project. It is not affiliated with or endorsed by Lucide; it redistributes Lucide's icons under their license (see [License](#license)). It was called lucide-pen until 0.3.0.

**Status: experiment.** Version 0.4.0 holds Lucide 1.96.0's 2,212 icons, plus 53 aliases for ids Lucide has renamed since 1.48.0, and lab 0.25.0's 363 icons, plus 8 aliases for lab ids that have moved into Lucide (such as `layout-grid-plus`) and 14 retired ids that lab has dropped (such as `burger`).

## Using it in Pen

The package isn't published to a registry, so install it from GitHub, pinned to a release tag (or a commit):

```sh
bun add -d github:superbmeteor/lucide-foundry#v0.4.0   # or: npm install -D github:superbmeteor/lucide-foundry#v0.4.0
```

Then link your Pen files to the libraries. The CLI is plain JavaScript, so it runs with `npx`, `bunx` or `pnpm exec` (Node 22 or later, or Bun):

```sh
npx lucide-foundry link designs/my-design.pen   # or a directory: every .pen file in it
```

`link` adds two imports to each file, with paths relative to the file, to the copy of the package in the nearest `node_modules` above it:

```json
"imports": {
  "lucide": "../../node_modules/@superbmeteor/lucide-foundry/dist/lucide.lib.pen",
  "lucide-lab": "../../node_modules/@superbmeteor/lucide-foundry/dist/lucide-lab.lib.pen"
}
```

Refer to an icon as `lucide:<lucide-name>` or `lucide-lab:<lab-name>`, and to the color variable as `$lucide:icon`. The aliases are the importing file's choice: `--lucide` and `--lab` pick others for new imports. If a file already uses an alias for some other library, `link` leaves that file as it is, says so and exits 1, and links the rest; pick another alias for it. A library a file already imports keeps its alias, since every instance names it, and `link` only corrects its path; run it again after moving a file. Pen reads imports only when it opens a file, so reopen linked files, and reopen importing files after upgrading the package.

Moving from `@superbmeteor/lucide-pen` (0.2.0 or earlier) changes the folder the libraries are installed in, `node_modules/@superbmeteor/lucide-foundry`, but not the libraries' file names, ids or aliases. Install the new package, then run `npx lucide-foundry link` on your Pen files before opening them in Pen, so their imports point at the new folder; otherwise Pen detaches the instances.

When Pen can't find an imported library, it silently turns the library's instances into local copies. `npx lucide-foundry link --check designs` changes nothing and exits 1 if any file would change, so it can guard CI or a pre-commit hook against broken paths.

Pen's components panel lists every imported library's components in one list, sorted by name. So that ours stay together, they're named by group: `Lucide / activity`, `Lucide Aliases / circle-alert`, `Lucide Lab / venn`, `Lucide Lab Retired / burger`. Names are only labels; instances refer to the permanent ids, so names can change between releases without breaking anything.

To see which release a file is using, place an instance of a library's About component, which is first in its group: `Lucide` (id `lucide:About`) or `Lucide Lab` (id `lucide-lab:About`). It shows the lucide-foundry version, the Lucide package and version with the date npm published it, and how many icons and aliases the library holds, and it updates when the library does.

[`examples/sample.pen`](examples/sample.pen) imports both libraries from this repository and shows core and lab icons, renamed ids drawn through their aliases, core and lab `layout-grid-plus` (two different icons until lab 0.14.0; lab's is now an alias of Lucide's), one icon from 16 to 96 points, and color overrides. Pen named its imports `n` (core) and `4` (lab) there, when they were added in Pen's UI; `bun run check` checks that they're linked.

## Using it in Swift

The Swift package, `LucideFoundry`, has two libraries, `Lucide` and `LucideLab`. They are separate modules because Lab can use an id Lucide uses for a different icon. Each icon is an image in the module's asset catalog: an SVG of the same filled outline the Pen library draws, 24 × 24 points. It's a template image, so it takes the color it's drawn in, and it keeps its vector data, so it stays sharp at any size. The package needs macOS 13 or iOS 16 or later.

It isn't published to the Swift Package Index, so add it by its GitHub URL, pinned to a release tag. Pin the same release your Pen files use, so that the app and the designs draw the same icons. In Xcode, choose File › Add Package Dependencies…, enter `https://github.com/superbmeteor/lucide-foundry`, set the rule to Exact Version `0.4.0`, and add `Lucide`, `LucideLab` or both to your target. In `Package.swift`:

```swift
dependencies: [
    .package(url: "https://github.com/superbmeteor/lucide-foundry", exact: "0.4.0"),
],
targets: [
    .target(name: "MyApp", dependencies: [
        .product(name: "Lucide", package: "lucide-foundry"),
        .product(name: "LucideLab", package: "lucide-foundry"),
    ]),
]
```

With XcodeGen, in `project.yml`:

```yaml
packages:
  LucideFoundry:
    url: https://github.com/superbmeteor/lucide-foundry
    exactVersion: 0.4.0
targets:
  MyApp:
    dependencies:
      - package: LucideFoundry
        product: Lucide
      - package: LucideFoundry
        product: LucideLab
```

Each module has an `Icon` enum with a case for each icon. Its raw value is the icon's Lucide id, and its name is the id in lower camel case: `circle-exclamation-point` is `.circleExclamationPoint`, `arrow-down-0-1` is `.arrowDown01`. Both modules call the enum `Icon`, so where both are imported, write `Lucide.Icon` and `LucideLab.Icon`.

```swift
import Lucide
import LucideLab

Image(lucide: .activity)                  // SwiftUI; takes the foreground style
    .resizable()
    .frame(width: 16, height: 16)
Image(lucideLab: .tabPlus)

Lucide.Icon.circleExclamationPoint.nsImage   // AppKit: a template NSImage
Lucide.Icon.circleExclamationPoint.uiImage   // UIKit: an .alwaysTemplate UIImage

Lucide.Icon(id: "circle-alert")           // by id or alias: .circleExclamationPoint
```

Lucide's aliases are deprecated members renamed to the icon they now draw, so `Lucide.Icon.circleAlert` still builds, with a warning and a fix-it, and `Lucide.Icon.aliases` maps each alias id to its icon. SwiftUI names an image's accessibility label after the icon's id, so give an icon that carries meaning an `.accessibilityLabel`, and hide one that's decorative.

Xcode and `xcodebuild` compile the asset catalogs; `swift build` on the command line only copies them. So the images load in anything Xcode builds, but not in a binary built with `swift build`, where `nsImage` and `uiImage` stop the program with a message saying why.

## Rules

- **Ids are permanent.** An id that has appeared in a release stays in every later release of its library and keeps drawing the icon it meant.
  - A renamed Lucide icon keeps its old name as an alias: a copy of the icon it was renamed to.
  - A lab icon that graduates into Lucide keeps its lab id as an alias of the Lucide icon of the same name.
  - An icon dropped with no successor is retired: it keeps the outline it last had.
- **Releases are never deleted or unpublished**, because a consumer's old commits pin them.

Each library has an ids file beside it in `dist/`, `lucide.ids.json` and `lucide-lab.ids.json`. It records the release the library was built from and the date npm published it, the aliases (old id → Lucide icon) and the retired ids. On the canvas, the `About` component comes first, then a white sheet with the release's icons in a grid, then, after a blank row, the aliases, then the retired ids.

`generate` asks the npm registry for a release's publish date the first time it builds that release, and keeps it in the ids file, so later runs, including `check`, work offline.

## Updating to new Lucide releases

The releases are the exact versions of the `lucide-static` and `@lucide/lab` dev dependencies. The generator needs only Bun, on any platform; [mise](https://mise.jdx.dev) installs the version in `mise.toml` (`mise install`), then `bun install` sets up the rest. Each script is also a mise task (`mise tasks` lists them; `mise run update`), which installs dependencies first.

```sh
bun run update
```

`update` moves each package to its next release on npm and runs `bun run generate`. The next release is the newest release in the package's current major version, or, if the package is already on the last release of that major, the newest release of the next major. If the version in `package.json` already has a release tag, `update` bumps its minor version. To pick versions yourself, run `bun add -d --exact lucide-static@<version> @lucide/lab@<version>` and then `bun run generate`.

`generate` rewrites everything in `dist/` and `Sources/` and `LICENSE-LUCIDE`; never edit them by hand. For each library it lists the icons added, the icons redrawn, and the ids that have become aliases or been retired. Update the status line above and commit.

The `update` workflow (`.github/workflows/update.yml`) runs `update` every day and from the Actions tab. When there's a new release, it runs `bun run check` and opens a pull request from the `update-lucide` branch, or refreshes the one already open. A daily run leaves an open pull request alone if it already has the newest releases, so its approved checks stand; run the workflow from the Actions tab to regenerate it anyway, such as after changing the generator. The pull request lists what `generate` reported. If `generate` stops on an id conflict, the workflow run fails, and GitHub emails whoever last edited the schedule.

- Ids carry forward from the current libraries and ids files, so generate from the last release, not from a clean checkout of an older one.
- Lucide drops old aliases at major versions. To keep following renames, update to the last release of each major version before moving to the next.
- Update lab and Lucide together. When a lab icon graduates, its lab id becomes an alias only if the Lucide release being built already has the icon; otherwise the id is retired, and a retired id stays retired.
- If a release reuses an alias or retired id as the name of a new icon, `generate` stops rather than change what that id draws. Decide which icon the id should draw and edit the ids file to match.

`bun run check` checks the formatting (oxfmt; `bun run format` fixes it), lints (oxlint), type-checks the tools, runs their tests (`bun test`), regenerates everything in memory, failing if any generated file differs (or a file in an asset catalog isn't one it generates), and checks that the sample is linked. That catches hand edits and a dependency bump made without a regenerate. CI runs it on every push and pull request; `bun run hooks:install` sets up lefthook to run it before each commit.

`bun run swift:test` (macOS, with Xcode) builds and tests the Swift package: `swift build` and `swift test`, which check that each icon has its SVG, then `xcodebuild test`, which compiles the asset catalogs and checks that every icon in both modules loads as a 24 × 24 template image and draws, and that the aliases resolve. CI runs the same, and runs the tests in an iOS simulator too. `tools/swift-remote-check.sh` builds a scratch package outside the checkout that depends on this repository by its GitHub URL at the pushed `HEAD` (or a URL and revision you give it), for macOS and iOS; CI runs it on each commit.

### How the outlines are made

`tools/generate.ts` reads each package's `icon-nodes.json`, and Skia (`canvaskit-wasm`, pinned like the icon packages) strokes each SVG element 2 wide with round caps and joins. The strokes become the icon's path, with Skia's quadratic and conic curves written as cubics. They overlap where elements meet, which draws correctly under the nonzero fill rule. Skia can merge them into one shape, but its path operations fail on some icons and fill in holes on others, so the generator doesn't.

The Swift package's SVGs are the same paths, filled black, with the 24 × 24 grid as their view box. `tools/swift.ts` writes them, the asset catalogs and the Swift sources.

The only parts Lucide fills are dots of radius 1 or less, which the stroke already covers; the generator stops if a release fills anything larger. Lucide's renames come from `lucide-static`'s exports, which list every alias for each icon.

## License

The icon data is Lucide's, under the ISC license, with some icons from Feather under the MIT license; see `LICENSE-LUCIDE`. That covers the Lab icons too: `@lucide/lab` declares the ISC license and ships the same license file as `lucide-static` (the generator stops if their licenses ever differ). It covers the icons in both the Pen libraries and the Swift package. This repository's own code is under the MIT license; see `LICENSE`.
