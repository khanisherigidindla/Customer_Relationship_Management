# TODO - Production readiness / stability fixes

- [ ] Fix Vite build/dev startup: `artifacts/crm/vite.config.ts` currently throws if `PORT` and `BASE_PATH` env vars are missing.
- [ ] Update config to provide safe defaults for local runs (so `pnpm -C artifacts/crm run build` never fails due to missing env vars).
- [ ] Re-run frontend build to confirm no config-loading errors.
- [ ] Start frontend server and confirm it is reachable on localhost.
- [ ] Start backend with required env vars and confirm API endpoints respond.
- [ ] Perform end-to-end auth flows:
  - [ ] Register a new user
  - [ ] Login with that user
  - [ ] Verify persisted data in the expected DB tables/collections
- [ ] Document exact run commands + required env vars for production.

