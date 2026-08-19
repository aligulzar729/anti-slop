# Repository guidance

- `src/` is the canonical Oxlint plugin implementation.
- `src-eslint/` is the ESLint port of the same rules. Keep the two in sync: a rule change lands in both, and `src-eslint/compat.ts` absorbs every linter and AST difference so rule bodies stay comparable.
- Keep rules generic and suitable for reuse across repositories. Do not add application-specific names, paths, or exceptions.
- Use Oxlint's ESTree API in `src/` and the typescript-eslint AST in `src-eslint/`; do not add another production parser.
- Add focused RuleTester coverage for semantic rule changes, in both flavors.
- Run `pnpm sync:skill-assets` after changing production source.
- Run `pnpm check` before committing.
