# Edge functions

Self-hosted InsForge evaluates function source with `new Function` inside a Deno
Web Worker (`functions/worker-template.js` in the InsForge repo). There is no
TypeScript transpilation at runtime, so a `.ts` file deployed as-is fails with
`Unexpected token ':'` (upstream: InsForge#2152).

Write TypeScript, compile it with `tsc`, deploy the emitted `.js`.

## Workflow

```bash
# 1. edit the source
$EDITOR insforge/functions/sync-currencies/index.ts

# 2. compile every function (writes index.js beside each index.ts)
pnpm functions:build

# 3. deploy the artifact
npx @insforge/cli functions deploy sync-currencies \
  --file insforge/functions/sync-currencies/index.js
```

`index.js` is generated — never edit it by hand. It stays committed so what runs
in production is visible in git and matches the deployed file.

## Rules the compiler cannot enforce

The worker gives the function a bare scope. Break these and it fails at
invocation, not at build time.

- **Export with `export =`.** Not `export default`. `tsc` turns `export =` into
  `module.exports = handler`, which is the shape the runtime looks for. With
  `export default` the emitted `exports.default` is shadowed by a truthy
  `module.exports`, and the runtime reports "No function exported".
- **No runtime imports.** The worker has `import: false` permission and no module
  loader. `import type { ... }` is fine (erased at compile time). Anything that
  must run has to come from the globals.
- **Do not import the SDK.** `createClient` is injected as a parameter of the
  wrapper. Declare it instead:

  ```ts
  declare const createClient: typeof import('@insforge/sdk').createClient
  ```

- **Do not import `Deno`.** It is a mock, injected as a parameter. `Deno.env.get`
  reads secrets from `system.secrets`; `Deno.run` / `spawn` / `Command` throw by
  design. Declare only what you use:

  ```ts
  declare const Deno: { env: { get(key: string): string | undefined } }
  ```

- **`fetch`, `Request`, `Response`, `FormData`, `Blob`** are real and available.

## Adding a function

One directory per slug, `index.ts` + generated `index.js`. The directory name is
the slug the CLI deploys and the path segment of
`https://<api-base>/functions/<slug>`. `insforge/functions/tsconfig.json` picks
up every `.ts` under this folder, so no per-function config is needed.
