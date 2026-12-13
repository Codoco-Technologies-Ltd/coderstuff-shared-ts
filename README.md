# coderstuff-shared-ts

`@codoco-technologies-ltd/shared-ts`: the API client, shared types and design tokens for the CoderStuff One web apps.

## Use

The package is private, on GitHub Packages. In the app, add `.npmrc`:

```
@codoco-technologies-ltd:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

`NODE_AUTH_TOKEN` is a token with `read:packages`. Keep it in the environment, never in the file.

```ts
import { createApiClient, type Readiness } from "@codoco-technologies-ltd/shared-ts";
import "@codoco-technologies-ltd/shared-ts/tokens.css"; // --cs-* variables, dark under .dark

const api = createApiClient({
  baseUrl: "https://acme.example.com/api",
  token: () => session.token,
});
await api.get<Readiness>("/ready");
```

The fonts (Space Grotesk and Anek Bangla) are not bundled: the app loads them. Use `font-variant-numeric: tabular-nums` for figures in tables.

## Release

Raise `version` in `package.json`, merge, then push the tag `v<version>`.
