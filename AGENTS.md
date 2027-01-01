<!-- BEGIN:refined-typescript -->

## TypeScript checks

This project is set up with refined-typescript: a strict `tsconfig.json` and lint config, where each compiler option and lint rule has a comment that says why it is set.

- Before you say a change is done, run `pnpm run lint` and `pnpm run check` in the root, and fix what they report.
- Do not edit `tsconfig.refined.json`, `eslint.refined.mjs` or any other `*.refined.*` file. refined-typescript writes them again on every run.
- Do not turn off or loosen a compiler option or a lint rule, and do not add a disable comment, `@ts-ignore`, `@ts-expect-error`, `any`, a non-null assertion or a cast to make a report go away. Fix the code. When a report cannot be fixed without one of those, leave it and say so.
- Do not edit `eslint-suppressions.json` or a line marked `// refined-typescript: pending.` by hand. They hold what the code did not pass yet when it was set up. To work them down, run `npx refined-typescript@latest skill fix`, read what it prints in full and follow it. Do that again whenever you no longer have those steps in front of you.
- Do not run `eslint --fix`, because some of its fixes change what the code does or break its types. Run `npx refined-typescript@latest fix`, which applies only the ones that keep what the code does and lists the rest.

<!-- END:refined-typescript -->
