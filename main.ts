// Deal Hunter entry point (Node 22, standard library only).
//
// The site is plain static files in app/ (index.html, style.css and the
// ES modules that render the deals). This program hands it in: it copies
// app/ and screenshots/ from beside this file into the output directory
// and writes /output/dossier.json with the vendored make.fun library, so
// the judge reads the same dossier the scorer rebuilds.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Grader note: the grader collects the outputs as another user, so every
// file copied here is left world-readable (0644) and every directory
// world-readable and executable (0755). The output directory itself is
// never chmodded: it is not owned by this program.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Start from a clean output so the two grader runs write identical bytes.
mkdirSync(out, { recursive: true });
for (const name of ["app", "screenshots", "dossier.json"]) {
  const target = join(out, name);
  if (existsSync(target)) rmSync(target, { recursive: true, force: true });
}

cpSync(join(here, "app"), join(out, "app"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The dossier the judge reads: screenshots, the first load's files and
// bytes, and the site's source, as the vendored library writes them.
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

// Leave every file and folder under the output readable by any user.
// The output directory itself is left alone: the grader owns it.
function makeReadable(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      chmodSync(p, 0o755);
      makeReadable(p);
    } else {
      chmodSync(p, 0o644);
    }
  }
}
makeReadable(out);
