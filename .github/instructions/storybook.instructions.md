## Task
Add Storybook to test `viberato-music-catalog` components in isolation.

## Setup
- Read the current Storybook docs for Angular and choose the framework
  compatible with this project's Angular version. Tell me which and why.
- Set it up for the library project using Angular builders.
- Add `storybook` and `build-storybook` scripts.
- Load `viberato.css` globally.

## Stories
- One `*.stories.ts` file next to each component.
- Cover default, variants, disabled, loading, empty, error and long-text
  states, where they apply.
- Expose inputs as controls and log outputs as actions.
- Include stories for directives applied to `<viberato-button>`.

## Isolation
- Use mock data and fake services. No real backend or network calls.
- Provide dependencies with `applicationConfig` or `moduleMetadata`.
- Reset shared state between stories.

## Tests
- Add interaction tests with `play` functions, e.g. clicking a
  `viberatoPlaySong` button calls `play(song)`.
- Enable the accessibility addon and report violations.

## Keep it out of the package
Stories, mocks and Storybook dependencies must not be in the published build.

## Done when
`build-storybook`, the interaction tests and the library build all pass.