// Puts the OpenAPI spec in static/openapi.json, where the API reference page
// loads it and where it is served publicly at /openapi.json.
//
// With OPENAPI_SPEC_URL set, the spec is downloaded from that URL (CI and
// Docker builds). Otherwise it is copied from the API repo, next to this one;
// override the location with OPENAPI_SOURCE.
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const target = resolve(__dirname, "../static/openapi.json");
mkdirSync(dirname(target), { recursive: true });

const url = process.env.OPENAPI_SPEC_URL;
if (url) {
  const response = await fetch(url);
  if (!response.ok) {
    console.error("[sync-openapi] Download failed (%d) from %s", response.status, url);
    process.exit(1);
  }
  const body = await response.text();
  JSON.parse(body);
  writeFileSync(target, body);
  console.log("[sync-openapi] Downloaded %s -> %s", url, target);
  process.exit(0);
}

const source = resolve(process.env.OPENAPI_SOURCE ?? resolve(__dirname, "../../GC-Stats-Website/apps/web/openapi.json"));

if (!existsSync(source)) {
  if (existsSync(target)) {
    console.warn("[sync-openapi] Source spec not found at %s; reusing last synced copy at %s.", source, target);
    process.exit(0);
  }
  console.error("[sync-openapi] Source spec not found at %s, and no previously synced copy exists at %s. Set OPENAPI_SOURCE to override.", source, target);
  process.exit(1);
}

copyFileSync(source, target);
console.log("[sync-openapi] Synced %s -> %s", source, target);
