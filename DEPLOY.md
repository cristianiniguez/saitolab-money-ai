# Deploying SaitoLab Money

Dev and prod are separate InsForge backends (the `dev` branch and the parent project), each with its own frontend deployment. The InsForge CLI deploys to whichever backend it is currently switched to, so every step below runs once per environment.

| Environment | Frontend URL | InsForge backend | CLI switch |
|---|---|---|---|
| Development | https://saitolab-money-ai-dev.insforge.site | `https://znr8sdut-x4k.us-east.insforge.app` | `branch switch dev` |
| Production | https://saitolab-money-ai.insforge.site | `https://znr8sdut.us-east.insforge.app` | `branch switch --parent` |

## 0. Before deploying

Check that `.vercelignore` exists. `deployments deploy .` uploads the whole directory except a built-in exclude list (`node_modules`, `.git`, `.next`, `.env`, `.env.local`, agent config dirs, …). That list does **not** cover `data/` (local CSVs with real financial data) or `.env.local.prod`, so `.vercelignore` excludes them:

```
data
mocks
.env*
migrations
tsconfig.tsbuildinfo
```

Then confirm the build passes:

```bash
pnpm build
```

## 1. Development

```bash
npx -y @insforge/cli branch switch dev

# Confirm which backend the CLI targets
grep oss_host .insforge/project.json   # → https://znr8sdut-x4k.us-east.insforge.app

# Compare applied migrations with the files in migrations/, then apply any missing ones
npx -y @insforge/cli db migrations list
npx -y @insforge/cli db migrations up --all

# Deploy the frontend
npx -y @insforge/cli deployments deploy .
```

The deploy output should show `Applying .vercelignore (5 patterns)` and end with `Deployment complete` and a deployment ID.

## 2. Production

```bash
npx -y @insforge/cli branch switch --parent

grep oss_host .insforge/project.json   # → https://znr8sdut.us-east.insforge.app

# Check which migrations prod is missing
npx -y @insforge/cli db migrations list
```

**Apply migrations before deploying the frontend.** New pages and queries depend on the schema, so shipping code first breaks them. Read each pending SQL file in `migrations/` before applying it. Anything other than additive changes (drops, renames, NOT NULL without a default) needs a data plan first.

You can also check the schema directly:

```bash
npx -y @insforge/cli db query "select table_name from information_schema.tables where table_schema='public' order by 1"
```

Apply the migrations and deploy:

```bash
npx -y @insforge/cli db migrations up --all
npx -y @insforge/cli deployments deploy .
```

## 3. Verify

```bash
for u in https://saitolab-money-ai.insforge.site https://saitolab-money-ai-dev.insforge.site; do
  echo "$u $(curl -s -o /dev/null -w '%{http_code}' $u)"
done
```

Both should return `200`. Then sign in and click through the pages that changed.

## 4. Switch the CLI back to dev

```bash
npx -y @insforge/cli branch switch dev
```

Local development and new migrations should target dev by default. Leaving the CLI pointed at prod risks running ad-hoc SQL or migrations against production data.

## Notes

- `deployments env` vars (`NEXT_PUBLIC_INSFORGE_URL`, `NEXT_PUBLIC_INSFORGE_ANON_KEY`) are scoped to each linked context, so each deploy ships the right backend config automatically.
- Edge functions (`insforge/functions/`) deploy separately and are not part of `deployments deploy`.
- Migrations recorded on dev are not recorded on prod. Always run `db migrations list` against prod; don't assume the two match.
