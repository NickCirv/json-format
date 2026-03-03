#!/usr/bin/env node
// json-format — zero-dependency JSON swiss-army knife
// Node 18+ ES modules

import { readFileSync, writeFileSync } from 'fs'
import { resolve } from 'path'
import { createInterface } from 'readline'

// ─── ANSI Colors ───────────────────────────────────────────────────────────────
const C = {
  reset:   '\x1b[0m',
  key:     '\x1b[36m',   // cyan
  string:  '\x1b[32m',   // green
  number:  '\x1b[33m',   // yellow
  boolean: '\x1b[35m',   // magenta
  null:    '\x1b[31m',   // red
  bracket: '\x1b[37m',   // white
  comma:   '\x1b[90m',   // dark gray
}

const col = (text, c) => `${c}${text}${C.reset}`

// ─── Syntax Highlighter ────────────────────────────────────────────────────────
function highlight(value, indent, level = 0) {
  const pad = ' '.repeat(indent * level)
  const padInner = ' '.repeat(indent * (level + 1))

  if (value === null) return col('null', C.null)
  if (typeof value === 'boolean') return col(String(value), C.boolean)
  if (typeof value === 'number') return col(String(value), C.number)
  if (typeof value === 'string') return col(JSON.stringify(value), C.string)

  if (Array.isArray(value)) {
    if (value.length === 0) return col('[]', C.bracket)
    const items = value.map(v => `${padInner}${highlight(v, indent, level + 1)}`)
    return [col('[', C.bracket), items.join(col(',\n', C.comma)), `${pad}${col(']', C.bracket)}`].join('\n')
  }

  if (typeof value === 'object') {
    const keys = Object.keys(value)
    if (keys.length === 0) return col('{}', C.bracket)
    const entries = keys.map(k => {
      return `${padInner}${col(JSON.stringify(k), C.key)}: ${highlight(value[k], indent, level + 1)}`
    })
    return [col('{', C.bracket), entries.join(col(',\n', C.comma)), `${pad}${col('}', C.bracket)}`].join('\n')
  }

  return String(value)
}

function highlightTab(value, level = 0) {
  const pad = '\t'.repeat(level)
  const padInner = '\t'.repeat(level + 1)

  if (value === null) return col('null', C.null)
  if (typeof value === 'boolean') return col(String(value), C.boolean)
  if (typeof value === 'number') return col(String(value), C.number)
  if (typeof value === 'string') return col(JSON.stringify(value), C.string)

  if (Array.isArray(value)) {
    if (value.length === 0) return col('[]', C.bracket)
    const items = value.map(v => `${padInner}${highlightTab(v, level + 1)}`)
    return [col('[', C.bracket), items.join(col(',\n', C.comma)), `${pad}${col(']', C.bracket)}`].join('\n')
  }

  if (typeof value === 'object') {
    const keys = Object.keys(value)
    if (keys.length === 0) return col('{}', C.bracket)
    const entries = keys.map(k => {
      return `${padInner}${col(JSON.stringify(k), C.key)}: ${highlightTab(value[k], level + 1)}`
    })
    return [col('{', C.bracket), entries.join(col(',\n', C.comma)), `${pad}${col('}', C.bracket)}`].join('\n')
  }

  return String(value)
}

// ─── Error Location ────────────────────────────────────────────────────────────
function findErrorLocation(raw, errorMsg) {
  const posMatch = errorMsg.match(/position (\d+)/)
  if (!posMatch) return { line: null, col: null }
  const pos = parseInt(posMatch[1], 10)
  let line = 1, column = 1
  for (let i = 0; i < pos && i < raw.length; i++) {
    if (raw[i] === '\n') { line++; column = 1 } else { column++ }
  }
  return { line, col: column }
}

// ─── Validate ──────────────────────────────────────────────────────────────────
function validateJSON(raw) {
  try {
    JSON.parse(raw)
    return { valid: true }
  } catch (e) {
    const loc = findErrorLocation(raw, e.message)
    return { valid: false, message: e.message, ...loc }
  }
}

// ─── Sort Keys ─────────────────────────────────────────────────────────────────
function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys)
  if (value !== null && typeof value === 'object') {
    const sorted = {}
    for (const k of Object.keys(value).sort()) sorted[k] = sortKeys(value[k])
    return sorted
  }
  return value
}

// ─── Dot-Path Tokenizer ────────────────────────────────────────────────────────
function tokenizePath(pathStr) {
  const clean = pathStr.startsWith('.') ? pathStr.slice(1) : pathStr
  if (!clean) return []
  const tokens = []
  const re = /([^.[]+)|\[(\d+)\]/g
  let match
  while ((match = re.exec(clean)) !== null) {
    if (match[1] !== undefined) tokens.push({ type: 'key', value: match[1] })
    else tokens.push({ type: 'index', value: parseInt(match[2], 10) })
  }
  return tokens
}

function resolvePath(obj, pathStr) {
  const tokens = tokenizePath(pathStr)
  let current = obj
  for (const token of tokens) {
    if (current === null || current === undefined) return undefined
    current = current[token.value]
  }
  return current
}

function applySet(obj, pathStr, rawValue) {
  const tokens = tokenizePath(pathStr)
  if (tokens.length === 0) return obj

  // Parse the value
  let value
  if (rawValue === 'true') value = true
  else if (rawValue === 'false') value = false
  else if (rawValue === 'null') value = null
  else if (!isNaN(Number(rawValue)) && rawValue.trim() !== '') value = Number(rawValue)
  else { try { value = JSON.parse(rawValue) } catch { value = rawValue } }

  function setIn(current, depth) {
    const token = tokens[depth]
    const isLast = depth === tokens.length - 1
    const key = token.value

    if (isLast) {
      if (Array.isArray(current)) {
        const copy = [...current]
        copy[key] = value
        return copy
      }
      return { ...current, [key]: value }
    }

    const next = current == null ? null : current[key]
    const nextToken = tokens[depth + 1]
    const child = next != null ? next : (nextToken.type === 'index' ? [] : {})
    const updatedChild = setIn(child, depth + 1)

    if (Array.isArray(current)) {
      const copy = [...current]
      copy[key] = updatedChild
      return copy
    }
    return { ...current, [key]: updatedChild }
  }

  return setIn(obj, 0)
}

function applyDelete(obj, pathStr) {
  const tokens = tokenizePath(pathStr)
  if (tokens.length === 0) return obj

  function deleteIn(current, depth) {
    const token = tokens[depth]
    const isLast = depth === tokens.length - 1
    const key = token.value

    if (isLast) {
      if (Array.isArray(current)) {
        const copy = [...current]
        copy.splice(key, 1)
        return copy
      }
      const copy = { ...current }
      delete copy[key]
      return copy
    }

    if (current == null) return current
    const child = current[key]
    const updatedChild = deleteIn(child, depth + 1)

    if (Array.isArray(current)) {
      const copy = [...current]
      copy[key] = updatedChild
      return copy
    }
    return { ...current, [key]: updatedChild }
  }

  return deleteIn(obj, 0)
}

// ─── Stats ─────────────────────────────────────────────────────────────────────
function computeStats(value) {
  const stats = {
    totalKeys: 0,
    maxDepth: 0,
    typeCount: { object: 0, array: 0, string: 0, number: 0, boolean: 0, null: 0 },
    arraySizes: [],
  }

  function walk(v, depth) {
    if (depth > stats.maxDepth) stats.maxDepth = depth
    if (v === null) { stats.typeCount.null++; return }
    const t = typeof v
    if (t === 'string') { stats.typeCount.string++; return }
    if (t === 'number') { stats.typeCount.number++; return }
    if (t === 'boolean') { stats.typeCount.boolean++; return }
    if (Array.isArray(v)) {
      stats.typeCount.array++
      stats.arraySizes.push(v.length)
      for (const item of v) walk(item, depth + 1)
      return
    }
    if (t === 'object') {
      stats.typeCount.object++
      const keys = Object.keys(v)
      stats.totalKeys += keys.length
      for (const k of keys) walk(v[k], depth + 1)
    }
  }

  walk(value, 0)
  return stats
}

// ─── Diff ──────────────────────────────────────────────────────────────────────
function diffObjects(a, b, path = '') {
  const diffs = []

  if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)) {
    diffs.push({ path: path || '.', type: 'changed', from: a, to: b })
    return diffs
  }

  if (a === null && b === null) return diffs
  if (a === null || b === null) {
    diffs.push({ path: path || '.', type: 'changed', from: a, to: b })
    return diffs
  }

  if (Array.isArray(a)) {
    const maxLen = Math.max(a.length, b.length)
    for (let i = 0; i < maxLen; i++) {
      const p = `${path}[${i}]`
      if (i >= a.length) diffs.push({ path: p, type: 'added', value: b[i] })
      else if (i >= b.length) diffs.push({ path: p, type: 'removed', value: a[i] })
      else diffs.push(...diffObjects(a[i], b[i], p))
    }
    return diffs
  }

  if (typeof a === 'object') {
    const allKeys = new Set([...Object.keys(a), ...Object.keys(b)])
    for (const k of allKeys) {
      const p = path ? `${path}.${k}` : `.${k}`
      if (!(k in a)) diffs.push({ path: p, type: 'added', value: b[k] })
      else if (!(k in b)) diffs.push({ path: p, type: 'removed', value: a[k] })
      else diffs.push(...diffObjects(a[k], b[k], p))
    }
    return diffs
  }

  if (a !== b) diffs.push({ path: path || '.', type: 'changed', from: a, to: b })
  return diffs
}

function renderDiff(diffs) {
  if (diffs.length === 0) return col('No differences found.', C.boolean)
  return diffs.map(d => {
    if (d.type === 'added') return col(`+ ${d.path}: ${JSON.stringify(d.value)}`, C.string)
    if (d.type === 'removed') return col(`- ${d.path}: ${JSON.stringify(d.value)}`, C.null)
    return col(`~ ${d.path}:`, C.number) + ` ${col(JSON.stringify(d.from), C.null)} → ${col(JSON.stringify(d.to), C.string)}`
  }).join('\n')
}

// ─── YAML Serializer (hand-rolled) ────────────────────────────────────────────
function toYaml(value, indent = 0) {
  const pad = '  '.repeat(indent)

  if (value === null) return 'null'
  if (typeof value === 'boolean') return String(value)
  if (typeof value === 'number') return String(value)

  if (typeof value === 'string') {
    if (
      value.includes('\n') || value.includes(':') || value.includes('#') ||
      value.includes('"') || value.includes("'") ||
      value.startsWith(' ') || value.endsWith(' ') || value === '' ||
      /^(true|false|null|yes|no|on|off|\d.*)$/.test(value)
    ) {
      return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n')}"`
    }
    return value
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return '[]'
    return value.map(item => {
      if (typeof item === 'object' && item !== null && !Array.isArray(item)) {
        const keys = Object.keys(item)
        if (keys.length === 0) return `${pad}- {}`
        const firstKey = keys[0]
        const firstVal = toYaml(item[firstKey], indent + 1)
        const rest = keys.slice(1).map(k => `${pad}  ${k}: ${toYaml(item[k], indent + 1)}`)
        return [`${pad}- ${firstKey}: ${firstVal}`, ...rest].join('\n')
      }
      return `${pad}- ${toYaml(item, indent + 1)}`
    }).join('\n')
  }

  if (typeof value === 'object') {
    const keys = Object.keys(value)
    if (keys.length === 0) return '{}'
    return keys.map(k => {
      const v = value[k]
      if (typeof v === 'object' && v !== null) {
        if (Array.isArray(v) && v.length === 0) return `${pad}${k}: []`
        if (!Array.isArray(v) && Object.keys(v).length === 0) return `${pad}${k}: {}`
        return `${pad}${k}:\n${toYaml(v, indent + 1)}`
      }
      return `${pad}${k}: ${toYaml(v, indent)}`
    }).join('\n')
  }

  return String(value)
}

// ─── Read Input ────────────────────────────────────────────────────────────────
async function readInput(filePath) {
  if (filePath) {
    return readFileSync(resolve(filePath), 'utf8')
  }
  if (!process.stdin.isTTY) {
    return new Promise((res, rej) => {
      const rl = createInterface({ input: process.stdin })
      const chunks = []
      rl.on('line', line => chunks.push(line))
      rl.on('close', () => res(chunks.join('\n')))
      rl.on('error', rej)
    })
  }
  return null
}

// ─── Output ────────────────────────────────────────────────────────────────────
function writeOutput(text, outputFile) {
  if (outputFile) {
    const clean = text.replace(/\x1b\[[0-9;]*m/g, '')
    writeFileSync(resolve(outputFile), clean + '\n', 'utf8')
    process.stderr.write(`Written to ${outputFile}\n`)
  } else {
    process.stdout.write(text + '\n')
  }
}

// ─── Help ──────────────────────────────────────────────────────────────────────
function showHelp() {
  const lines = [
    '',
    col('json-format', C.key) + col(' v1.0.0', C.number) + ' — ' + col('zero-dependency JSON swiss-army knife', C.string),
    '',
    col('USAGE', C.boolean),
    '  json-format [options] [file]',
    '  cat data.json | json-format [options]',
    '',
    col('OPTIONS', C.boolean),
    `  ${col('(no flag)', C.key)}               Pretty-print with syntax highlighting`,
    `  ${col('--indent <n>', C.key)}            Custom indentation (default: 2)`,
    `  ${col('--tab', C.key)}                  Use tabs instead of spaces`,
    `  ${col('--minify', C.key)}               Minify to single line`,
    `  ${col('--validate', C.key)}             Validate JSON, show error location`,
    `  ${col('--sort', C.key)}                Sort all object keys alphabetically`,
    `  ${col('--get <path>', C.key)}           Extract value at dot-path (e.g. .users[0].name)`,
    `  ${col('--set <path> <val>', C.key)}     Set value at dot-path`,
    `  ${col('--delete <path>', C.key)}        Remove key at dot-path`,
    `  ${col('--keys', C.key)}                List top-level keys`,
    `  ${col('--stats', C.key)}               Show statistics (key count, depth, types)`,
    `  ${col('--diff <a> <b>', C.key)}         Structural diff between two JSON files`,
    `  ${col('--to yaml', C.key)}             Convert JSON to YAML`,
    `  ${col('--output <file>', C.key)}        Write result to file instead of stdout`,
    `  ${col('--help', C.key)}                Show this help`,
    '',
    col('EXAMPLES', C.boolean),
    "  echo '{\"a\":1}' | json-format",
    '  json-format data.json --indent 4',
    '  json-format data.json --minify --output out.json',
    '  json-format data.json --get ".users[0].name"',
    '  json-format data.json --set ".config.debug" true',
    '  json-format data.json --diff other.json',
    '  json-format data.json --to yaml',
    '  json-format data.json --stats',
    '',
  ]
  process.stdout.write(lines.join('\n') + '\n')
}

// ─── Arg Parser ────────────────────────────────────────────────────────────────
function parseArgs(argv) {
  const result = {
    flags: {},
    indent: 2,
    getPath: null,
    setPath: null,
    setValue: null,
    delPath: null,
    toFormat: null,
    outputFile: null,
    diffFiles: null,
    fileArg: null,
  }

  const args = argv.slice(2)
  const skipNext = new Set()

  for (let i = 0; i < args.length; i++) {
    if (skipNext.has(i)) continue
    const a = args[i]

    if (a === '--minify') result.flags.minify = true
    else if (a === '--validate') result.flags.validate = true
    else if (a === '--sort') result.flags.sort = true
    else if (a === '--keys') result.flags.keys = true
    else if (a === '--stats') result.flags.stats = true
    else if (a === '--tab') result.flags.tab = true
    else if (a === '--help' || a === '-h') result.flags.help = true
    else if (a === '--indent') { result.indent = parseInt(args[++i], 10) || 2 }
    else if (a === '--get') { result.getPath = args[++i] }
    else if (a === '--set') { result.setPath = args[++i]; result.setValue = args[++i] }
    else if (a === '--delete') { result.delPath = args[++i] }
    else if (a === '--to') { result.toFormat = args[++i] }
    else if (a === '--output') { result.outputFile = args[++i] }
    else if (a === '--diff') { result.diffFiles = [args[++i], args[++i]] }
    else if (!a.startsWith('-') && result.fileArg === null) result.fileArg = a
  }

  return result
}

// ─── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  const p = parseArgs(process.argv)

  if (p.flags.help) { showHelp(); process.exit(0) }

  // ── Diff (two-file mode) ──
  if (p.diffFiles) {
    const [f1, f2] = p.diffFiles
    if (!f1 || !f2) { process.stderr.write('--diff requires two file arguments\n'); process.exit(1) }
    let raw1, raw2
    try { raw1 = readFileSync(resolve(f1), 'utf8') } catch { process.stderr.write(`Cannot read ${f1}\n`); process.exit(1) }
    try { raw2 = readFileSync(resolve(f2), 'utf8') } catch { process.stderr.write(`Cannot read ${f2}\n`); process.exit(1) }
    const v1 = validateJSON(raw1), v2 = validateJSON(raw2)
    if (!v1.valid) { process.stderr.write(`${f1}: ${v1.message}\n`); process.exit(1) }
    if (!v2.valid) { process.stderr.write(`${f2}: ${v2.message}\n`); process.exit(1) }
    const diffs = diffObjects(JSON.parse(raw1), JSON.parse(raw2))
    writeOutput(renderDiff(diffs), p.outputFile)
    process.exit(diffs.length === 0 ? 0 : 1)
  }

  // Read input
  let raw
  try { raw = await readInput(p.fileArg) }
  catch (e) { process.stderr.write(`Error reading file: ${e.message}\n`); process.exit(1) }

  if (raw === null || raw.trim() === '') {
    if (!p.fileArg) { showHelp(); process.exit(0) }
    process.stderr.write('No input provided\n'); process.exit(1)
  }

  // ── Validate mode ──
  if (p.flags.validate) {
    const result = validateJSON(raw)
    if (result.valid) { writeOutput(col('Valid JSON', C.boolean), p.outputFile); process.exit(0) }
    const locStr = result.line ? ` at line ${result.line}, column ${result.col}` : ''
    process.stderr.write(col(`Invalid JSON${locStr}: ${result.message}`, C.null) + '\n')
    process.exit(1)
  }

  // Parse JSON
  let parsed
  try { parsed = JSON.parse(raw) }
  catch (e) {
    const loc = findErrorLocation(raw, e.message)
    const locStr = loc.line ? ` at line ${loc.line}, column ${loc.col}` : ''
    process.stderr.write(col(`JSON parse error${locStr}: ${e.message}`, C.null) + '\n')
    process.exit(1)
  }

  // ── Minify ──
  if (p.flags.minify) { writeOutput(JSON.stringify(parsed), p.outputFile); return }

  // ── Sort ──
  if (p.flags.sort) parsed = sortKeys(parsed)

  // ── Get ──
  if (p.getPath !== null) {
    const result = resolvePath(parsed, p.getPath)
    if (result === undefined) { process.stderr.write(col(`Path not found: ${p.getPath}`, C.null) + '\n'); process.exit(1) }
    if (typeof result === 'object' && result !== null) {
      writeOutput(p.flags.tab ? highlightTab(result) : highlight(result, p.indent), p.outputFile)
    } else {
      const c = result === null ? C.null : typeof result === 'string' ? C.string : typeof result === 'number' ? C.number : C.boolean
      writeOutput(col(JSON.stringify(result), c), p.outputFile)
    }
    return
  }

  // ── Set ──
  if (p.setPath !== null) {
    if (p.setValue === undefined) { process.stderr.write('--set requires a value argument\n'); process.exit(1) }
    parsed = applySet(parsed, p.setPath, p.setValue)
  }

  // ── Delete ──
  if (p.delPath !== null) parsed = applyDelete(parsed, p.delPath)

  // ── Keys ──
  if (p.flags.keys) {
    if (typeof parsed !== 'object' || parsed === null) { process.stderr.write('--keys requires a JSON object at root\n'); process.exit(1) }
    const keys = Array.isArray(parsed)
      ? parsed.map((_, i) => col(String(i), C.number))
      : Object.keys(parsed).map(k => col(k, C.key))
    writeOutput(keys.join('\n'), p.outputFile); return
  }

  // ── Stats ──
  if (p.flags.stats) {
    const s = computeStats(parsed)
    const lines = [
      `${col('Total keys:', C.key)}    ${col(String(s.totalKeys), C.number)}`,
      `${col('Max depth:', C.key)}     ${col(String(s.maxDepth), C.number)}`,
      `${col('Objects:', C.key)}       ${col(String(s.typeCount.object), C.number)}`,
      `${col('Arrays:', C.key)}        ${col(String(s.typeCount.array), C.number)}`,
      `${col('Strings:', C.key)}       ${col(String(s.typeCount.string), C.number)}`,
      `${col('Numbers:', C.key)}       ${col(String(s.typeCount.number), C.number)}`,
      `${col('Booleans:', C.key)}      ${col(String(s.typeCount.boolean), C.number)}`,
      `${col('Nulls:', C.key)}         ${col(String(s.typeCount.null), C.number)}`,
    ]
    if (s.arraySizes.length > 0) {
      const max = Math.max(...s.arraySizes)
      const avg = (s.arraySizes.reduce((a, b) => a + b, 0) / s.arraySizes.length).toFixed(1)
      lines.push(`${col('Array sizes:', C.key)}   max=${col(String(max), C.number)} avg=${col(avg, C.number)}`)
    }
    writeOutput(lines.join('\n'), p.outputFile); return
  }

  // ── To YAML ──
  if (p.toFormat === 'yaml') { writeOutput(toYaml(parsed), p.outputFile); return }

  // ── Default: Pretty-print with syntax highlighting ──
  const result = p.flags.tab ? highlightTab(parsed) : highlight(parsed, p.indent)
  writeOutput(result, p.outputFile)
}

main().catch(e => {
  process.stderr.write(`Unexpected error: ${e.message}\n`)
  process.exit(1)
})
