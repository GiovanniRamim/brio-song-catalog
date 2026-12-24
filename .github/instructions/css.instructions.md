## CSS
Ship the classes as a global stylesheet consumers can import.

### Export
- Put styles in `projects/viberato-music-catalog/styles/viberato.css`.
- Include it in the build through `assets` in `ng-package.json`, and add an
  `exports` entry for it in the library's `package.json`.
- Document the import in the README.

### Rules
- Short names with a `b-` prefix: `.b-btn`, `.b-row`, `.b-gap`.
- One purpose per class. Combine classes in templates instead of creating
  specific ones: `class="b-btn b-primary b-sm"`, not
  `.b-player-small-primary-button`.
- Search the existing classes before adding one. Add a class only if no
  combination does the job.
- Single-class selectors: no IDs, `!important` or nesting deeper than one level.
- Use CSS variables for colors, spacing, radius and font sizes, so
  consumers can theme the library.
- Component styles are only for what the shared classes can't express.

### Catalog
Keep `CLASSES.md` listing each class, its purpose and example combinations.
Read it before writing any styles.

### Done when
A fresh app that installs the `.tgz` and imports the stylesheet renders the
components correctly.