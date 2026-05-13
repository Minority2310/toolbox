import { cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const dist = path.join(root, "dist");
const portalDist = path.join(root, "apps/portal/dist");
const json4uOut = path.join(root, "apps/json-for-you/out");
const json4uNextStatic = path.join(root, "apps/json-for-you/.next/static");
const json4uPublic = path.join(root, "apps/json-for-you/public");
const json4uDest = path.join(dist, "tools/json-for-you");

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await cp(portalDist, dist, { recursive: true });
await mkdir(json4uDest, { recursive: true });
await cp(json4uOut, json4uDest, { recursive: true });
await cp(json4uPublic, dist, { recursive: true });
await mkdir(path.join(dist, "tools/json-for-you/_next/static"), { recursive: true });
await cp(json4uNextStatic, path.join(dist, "tools/json-for-you/_next/static"), {
  recursive: true,
});
