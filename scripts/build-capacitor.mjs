import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const tmpDir = ".cap-tmp";
const serverItems = [
  "src/app/api",
  "src/middleware.ts",
  "src/app/sitemap.ts",
  "src/app/robots.ts",
];

fs.mkdirSync(tmpDir, { recursive: true });
const moved = [];

try {
  for (const item of serverItems) {
    if (fs.existsSync(item)) {
      const dest = path.join(tmpDir, item.replace(/\//g, "__"));
      fs.renameSync(item, dest);
      moved.push([item, dest]);
    }
  }

  execSync("npx next build", {
    stdio: "inherit",
    env: { ...process.env, BUILD_TARGET: "capacitor" },
  });
} finally {
  for (const [orig, dest] of moved) {
    if (fs.existsSync(dest)) fs.renameSync(dest, orig);
  }
  fs.rmSync(tmpDir, { recursive: true, force: true });
}