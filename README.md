![Banner](banner.svg)

# json-format

> Format, minify, validate, colorize, and transform JSON — the swiss-army knife for JSON on the CLI

**Zero dependencies. Pure Node.js. Works with stdin.**

```bash
echo '{"name":"Nick","score":100}' | json-format
cat data.json | json-format --to yaml
json-format big.json --get ".users[0].name"
```

---

## Install

```bash
npm install -g json-format
# or run directly
npx json-format data.json
```

Or clone and link:

```bash
git clone https://github.com/NickCirv/json-format.git
cd json-format
npm link
```

## Usage

```
json-format [options] [file]
cat data.json | json-format [options]
```

## Features

| Flag | Description |
|------|-------------|
| *(no flag)* | Pretty-print with syntax highlighting |
| `--indent <n>` | Custom indentation (default: 2) |
| `--tab` | Use tabs instead of spaces |
| `--minify` | Minify to single line |
| `--validate` | Validate JSON, show line/column of error |
| `--sort` | Sort all object keys alphabetically (recursive) |
| `--get <path>` | Extract value at dot-path (e.g. `.users[0].name`) |
| `--set <path> <val>` | Set value at dot-path |
| `--delete <path>` | Remove key at dot-path |
| `--keys` | List top-level keys |
| `--stats` | Statistics: key count, depth, array lengths, types |
| `--diff <a> <b>` | Structural diff between two JSON files |
| `--to yaml` | Convert JSON to YAML (no external deps) |
| `--output <file>` | Write result to file instead of stdout |
| `--help` | Show help |

## Examples

```bash
# Pretty-print with colors
json-format data.json

# Custom indent
json-format data.json --indent 4

# Tabs
json-format data.json --tab

# Minify
echo '{ "a": 1, "b": 2 }' | json-format --minify

# Validate
json-format bad.json --validate
# → Invalid JSON at line 3, column 5: Unexpected token ...

# Sort keys (recursive)
json-format data.json --sort

# Extract nested value
json-format data.json --get ".users[0].email"

# Set a value
json-format data.json --set ".config.debug" true

# Delete a key
json-format data.json --delete ".config.legacy"

# List top-level keys
json-format data.json --keys

# Statistics
json-format large.json --stats
# Total keys:    147
# Max depth:     5
# Strings:       89
# Arrays:        12
# Array sizes:   max=50 avg=8.3

# Diff two JSON files
json-format v1.json --diff v2.json
# + .users[2]: {"name":"Alice"}
# ~ .config.debug: false → true
# - .deprecated: null

# Convert to YAML
json-format data.json --to yaml

# Write output to file (no ANSI codes)
json-format data.json --output pretty.json
```

## Syntax Highlighting

Keys: **cyan** | Strings: **green** | Numbers: **yellow** | Booleans: **magenta** | Null: **red**

## Requirements

- Node.js 18+
- Zero npm dependencies — only built-in modules (`fs`, `path`, `readline`, `process`)

## License

MIT
