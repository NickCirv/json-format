# json-format — research record

## Revision and scope

- Repository: [NickCirv/json-format](https://github.com/NickCirv/json-format)
- Commit: `8b4c223dd6d0165d7f7118f50d73910f832ce1ab`
- Tree: `097ec03351e392db3de9eb3b0e860b26197c6696`
- Captured: 6 of 6 eligible text files (all eligible text files).
- Recursive tree truncated: `False`.
- Runtime verification: **unverified**; no repository code, installation or test command was executed.

The captured file inventory is broader than the semantic review. Authoring inspected package metadata, entrypoint/argument handling and implementation paths relevant to the claims below, plus test declarations. This is documentation research, not a line-by-line security audit. Generated/binary artifacts, lockfiles and file types outside the acquisition filter were not inspected.

## Claim and evidence

| Claim | Pinned evidence | Status |
| --- | --- | --- |
| Runtime requirement and executable mapping | [package.json](https://github.com/NickCirv/json-format/blob/8b4c223dd6d0165d7f7118f50d73910f832ce1ab/package.json) | verified in manifest; installation unverified |
| Format, inspect and make selected edits to JSON input. | [implementation](https://github.com/NickCirv/json-format/blob/8b4c223dd6d0165d7f7118f50d73910f832ce1ab/index.js) | partially verified by static implementation review |
| Operational limits and side effects | [implementation](https://github.com/NickCirv/json-format/blob/8b4c223dd6d0165d7f7118f50d73910f832ce1ab/index.js) and source map in [reference](REFERENCE.md) | partially verified; runtime unverified |
| Test command definition | [package.json](https://github.com/NickCirv/json-format/blob/8b4c223dd6d0165d7f7118f50d73910f832ce1ab/package.json) | verified as a declaration only |

## Findings carried into the rewrite

The path syntax is limited and the built-in YAML formatter is not a general YAML engine. Diff syntax requires two paths after --diff; one older help example omits the second path.

No runtime checks were executed for this documentation review. The committed smoke test checks entrypoint JavaScript syntax; it does not exercise the command behavior.

## Documentation inventory and disposition

| Existing document | Disposition |
| --- | --- |
| [README.md](https://github.com/NickCirv/json-format/blob/8b4c223dd6d0165d7f7118f50d73910f832ce1ab/README.md) | Rewritten overview; historical copy remains at this pinned URL. |

New supporting documents: `docs/REFERENCE.md` and `docs/RESEARCH.md`. No original source or protected legal/security file was changed.

## Protected-file evidence

- `LICENSE` SHA-256 `68729cab364d82364078b08d8580ccfa51dc69c81a7d64e8d8d47a1da6c9349d`.

## Remaining verification

Clean installation, useful-command execution, malformed input, side-effect boundaries, platform compatibility and end-to-end tests remain unverified. Package-registry availability and live API destinations were not checked. No performance, customer-adoption, compliance or production-readiness claim is made.

## Captured evidence index

- [LICENSE](https://github.com/NickCirv/json-format/blob/8b4c223dd6d0165d7f7118f50d73910f832ce1ab/LICENSE) · blob `05b804beeec7d1a6c933d087387ba4adf6463d93`.
- [README.md](https://github.com/NickCirv/json-format/blob/8b4c223dd6d0165d7f7118f50d73910f832ce1ab/README.md) · blob `5320bcdbc3c1581ab84997280918d4ea6159c8e1`.
- [package.json](https://github.com/NickCirv/json-format/blob/8b4c223dd6d0165d7f7118f50d73910f832ce1ab/package.json) · blob `3c96fdad99a106cf010cc6f4dca7e3a851046a4b`.
- [.github/workflows/ci.yml](https://github.com/NickCirv/json-format/blob/8b4c223dd6d0165d7f7118f50d73910f832ce1ab/.github/workflows/ci.yml) · blob `44515034a394670de44454a7a1bd2c7ef0c9836e`.
- [index.js](https://github.com/NickCirv/json-format/blob/8b4c223dd6d0165d7f7118f50d73910f832ce1ab/index.js) · blob `26644c0e1ae0e93ce643e94f2a15765e4b121272`.
- [test/smoke.test.js](https://github.com/NickCirv/json-format/blob/8b4c223dd6d0165d7f7118f50d73910f832ce1ab/test/smoke.test.js) · blob `ebbccaaf2583b4850575f835313e4b0afd21bff7`.

## Tree files outside the captured text set

These paths were mapped but their contents were not acquired in this research pass:

- `banner.svg`
