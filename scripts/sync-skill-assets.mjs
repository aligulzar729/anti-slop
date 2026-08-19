import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const flavors = [
  { source: join(root, "src"), destination: join(root, "skills/install-anti-slop/assets/anti-slop") },
  {
    source: join(root, "src-eslint"),
    destination: join(root, "skills/install-anti-slop/assets/anti-slop-eslint"),
  },
];
const check = process.argv.includes("--check");

/** Test files and the test harness stay in this repository; only rule sources are vendored. */
function isAsset(path) {
  return !path.endsWith(".test.ts") && !path.endsWith("rule-tester.ts");
}

function files(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return files(path);
    if (!isAsset(entry.name)) return [];
    return extname(entry.name) === ".ts" ? [path] : [];
  });
}

for (const { source, destination } of flavors) {
  if (check) {
    const expected = files(source).map((path) => relative(source, path)).sort();
    const actual = existsSync(destination)
      ? files(destination).map((path) => relative(destination, path)).sort()
      : [];
    if (JSON.stringify(expected) !== JSON.stringify(actual)) {
      throw new Error(
        `Skill assets differ from ${relative(root, source)}; run \`pnpm sync:skill-assets\`.`,
      );
    }
    for (const path of expected) {
      if (readFileSync(join(source, path), "utf8") !== readFileSync(join(destination, path), "utf8")) {
        throw new Error(`${path} differs from its skill asset; run \`pnpm sync:skill-assets\`.`);
      }
    }
    console.log(`Skill assets match ${relative(root, source)}.`);
  } else {
    rmSync(destination, { recursive: true, force: true });
    mkdirSync(destination, { recursive: true });
    cpSync(source, destination, { recursive: true, filter: isAsset });
    console.log(`Synced ${relative(root, destination)}.`);
  }
}
