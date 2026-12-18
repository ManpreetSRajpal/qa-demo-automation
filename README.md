# qa-demo-automation

A tiny Playwright API test project with dummy tests, used to produce realistic GitHub Actions runs and reports.
Part of the QA sandbox (see the README one level up).

```bash
npm ci
npx playwright test --grep "@teamAlpha\.Regression"   # tests run against a small local server, no browser needed
```

Tags: `@<team>.Regression`, `@<service>.Smoke`, `@epic:<id>`, `@story:<id>`, and the status tags `@planned`,
`@in-progress` and `@backlog` on placeholder tests. Set `DEMO_ALL_GREEN=1` to make the deliberately failing test pass.
