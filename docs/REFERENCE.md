# json-format — command reference

[Overview](../README.md) · [Research record](RESEARCH.md)

Describes revision `8b4c223dd6d0165d7f7118f50d73910f832ce1ab`. Commands are source-inspected; no execution results are asserted.

## Workflow

Reads a file or stdin and supports indentation, minification, key sorting, validation, path get/set/delete, statistics and a structural diff. Output normally goes to stdout; --output writes a file.

Use --diff first.json second.json for comparison. Setting/deleting changes the emitted object; persist only after reviewing output.

```bash
node index.js package.json --sort
```

## Commands and controls

| Control | Behavior in the inspected implementation |
| --- | --- |
| `--sort` | Sort object keys recursively |
| `--get PATH` | Read a dot/index path |
| `--set PATH VALUE` | Modify emitted data |
| `--diff FILE_A FILE_B` | Compare two files |
| `--output PATH` | Write formatted output |

## Interpretation and side effects

The path syntax is limited and the built-in YAML formatter is not a general YAML engine. Diff syntax requires two paths after --diff; one older help example omits the second path.

## Implementation reference

- [package.json](https://github.com/NickCirv/json-format/blob/8b4c223dd6d0165d7f7118f50d73910f832ce1ab/package.json)
- [index.js](https://github.com/NickCirv/json-format/blob/8b4c223dd6d0165d7f7118f50d73910f832ce1ab/index.js)
- [test/smoke.test.js](https://github.com/NickCirv/json-format/blob/8b4c223dd6d0165d7f7118f50d73910f832ce1ab/test/smoke.test.js)
