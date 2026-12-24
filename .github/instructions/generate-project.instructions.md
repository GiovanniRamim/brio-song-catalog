## Task
Make `viberato-music-catalog` installable in other projects through
`package.json`, both from a local file and by version number.

## Package
- Set `name` and `version` (start at 0.1.0) in
  `projects/viberato-music-catalog/package.json`.
- List Angular and RxJS under `peerDependencies`, with the supported range.
- Make sure `private` is not `true`.
- Include README, CHANGELOG and DIRECTIVES.md in the built package.

## Scripts (root package.json)
- `lib:build`: `ng build viberato-music-catalog`
- `lib:pack`: build, then run `npm pack` inside `dist/viberato-music-catalog`

## Verify the local install
In a fresh Angular app outside this workspace, on a supported version:
- Install the `.tgz` with `npm install <path-to-tgz>`.
- Import one component, one directive and one service, and build.

## Prepare the version install
- Ask me which registry to use (public npm or private).
- Configure `publishConfig` for it. Don't commit tokens.
- Run `npm publish --dry-run` in `dist/viberato-music-catalog`.
- Do NOT publish. Give me the command.

## Document
Add both installation methods to the README.