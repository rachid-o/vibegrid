# Agent instructions

Guidance for AI agents working on this codebase.

## Before finishing any task

1. **Run tests.** Always run the test suite and ensure all tests pass:
   ```bash
   npm run test
   ```

2. **Verify the build.** Ensure the project builds without errors:
   ```bash
   npm run build
   ```
   If the build fails (TypeScript, Vite, or PWA/Workbox errors), fix the issues before considering the task complete.

3. Do not leave the codebase in a state where `npm run test` or `npm run build` fails.
