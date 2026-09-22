![json-format — Nicholas Ashkar repository collection](assets/nicholas-ashkar/banner.png)

# json-format

Format, inspect and make selected edits to JSON input.


<a id="usage"></a>

## What it does

Reads a file or stdin and supports indentation, minification, key sorting, validation, path get/set/delete, statistics and a structural diff. Output normally goes to stdout; --output writes a file. See the pinned [implementation](https://github.com/NickCirv/json-format/blob/8b4c223dd6d0165d7f7118f50d73910f832ce1ab/index.js).


<a id="install"></a>

## Quickstart

Node requirement from the inspected manifest: **`>=20`**. Use --diff first.json second.json for comparison. Setting/deleting changes the emitted object; persist only after reviewing output.

The following example is **source-inspected, not executed**. It uses a pinned checkout; npm package publication is not assumed. Replace project paths or provide the stated input fixtures before running it.

```bash
git clone https://github.com/NickCirv/json-format.git
cd json-format
git checkout 8b4c223dd6d0165d7f7118f50d73910f832ce1ab
npm install --ignore-scripts
node index.js package.json --sort
```

Dependencies are installed with lifecycle scripts disabled in this recipe. Read the package scripts before enabling any lifecycle step required by your environment.

## Usage and reference

`json-format` | `jf` are the executable names declared by the package. [Command reference](docs/REFERENCE.md) covers source-backed options and entry points.

| Control | Behavior in the inspected implementation |
| --- | --- |
| `--sort` | Sort object keys recursively |
| `--get PATH` | Read a dot/index path |
| `--set PATH VALUE` | Modify emitted data |
| `--diff FILE_A FILE_B` | Compare two files |
| `--output PATH` | Write formatted output |

## Limits and operational notes

The path syntax is limited and the built-in YAML formatter is not a general YAML engine. Diff syntax requires two paths after --diff; one older help example omits the second path.

## Development

No runtime checks were executed for this documentation review. The committed smoke test checks entrypoint JavaScript syntax; it does not exercise the command behavior.

| Script | Declared command |
| --- | --- |
| `test` | `node --test` |

Work from the pinned source, keep changes focused, and reproduce the affected behavior with a small fixture before proposing a change. Existing contribution and security policies remain authoritative where present.

## Research and status

[Research record](docs/RESEARCH.md) identifies the inspected revision, source evidence, documentation disposition and verification gaps. Static inspection supports the descriptions here; runtime behavior, dependency installation and current hosted services remain unverified.

## License and author

[License](https://github.com/NickCirv/json-format/blob/8b4c223dd6d0165d7f7118f50d73910f832ce1ab/LICENSE)

[Nicholas Ashkar](https://nicholashkar.com) · Applied AI, systems and consulting.
