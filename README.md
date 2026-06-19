<div align="center">

# json-format

**Pretty-print, minify, validate, diff, and transform JSON — all from the terminal, zero dependencies**

[![License: MIT](https://img.shields.io/badge/license-MIT-blue?labelColor=0B0A09)](LICENSE)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-brightgreen?labelColor=0B0A09)](package.json)
[![Node](https://img.shields.io/badge/node-%3E%3D18-informational?labelColor=0B0A09)](package.json)

</div>

## Install

```bash
npx github:NickCirv/json-format --help
```

Or link globally:

```bash
git clone https://github.com/NickCirv/json-format.git
cd json-format && npm link
```

## Usage

```bash
json-format data.json                      # pretty-print with syntax highlighting
echo '{"a":1}' | json-format --minify      # minify via stdin
json-format data.json --to yaml            # convert to YAML (no deps)
json-format data.json --get ".users[0]"    # extract nested value
json-format v1.json --diff v2.json         # structural diff
```

| Flag | Description |
|------|-------------|
| *(no flag)* | Pretty-print with syntax highlighting |
| `--indent <n>` | Custom indentation (default: 2) |
| `--tab` | Use tabs instead of spaces |
| `--minify` | Minify to a single line |
| `--validate` | Validate JSON and report line/column of error |
| `--sort` | Sort all object keys recursively |
| `--get <path>` | Extract value at dot-path (e.g. `.users[0].name`) |
| `--set <path> <val>` | Set value at dot-path |
| `--delete <path>` | Remove key at dot-path |
| `--keys` | List top-level keys |
| `--stats` | Key count, max depth, array sizes, type breakdown |
| `--diff <a> <b>` | Structural diff between two JSON files |
| `--to yaml` | Convert to YAML (hand-rolled, no external deps) |
| `--output <file>` | Write result to file (strips ANSI codes) |

## What it does

Reads JSON from a file or stdin and applies the requested transformation. Syntax highlighting uses ANSI colours (keys cyan, strings green, numbers yellow, booleans magenta, null red). The `--diff` flag outputs a `+`/`-`/`~` patch showing added, removed, and changed values. The hand-rolled YAML serialiser covers all JSON types with no external dependencies.

---
<sub>Zero dependencies · Node 18+ · MIT · by <a href="https://github.com/NickCirv">NickCirv</a></sub>
