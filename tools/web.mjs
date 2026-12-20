import fs from "node:fs";
import * as esbuild from "esbuild";
import { createHash } from "node:crypto";
fs.rmSync("dist", { recursive: true, force: true });
fs.cpSync("public", "dist", { recursive: true });
fs.copyFileSync("app/globals.css", "dist/style.css");
const shared = process.env.SHARED_SITE || "";
if (shared && new URL(shared).protocol !== "https:")
  throw Error("SHARED_SITE must be HTTPS");
await esbuild.build({
  entryPoints: ["app/main.tsx"],
  outfile: "dist/journal.js",
  bundle: true,
  minify: true,
  jsx: "automatic",
  legalComments: "linked",
  target: "chrome105",
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [
    {
      name: "optional-site",
      setup(b) {
        b.onLoad({ filter: /config\.ts$/ }, () => ({
          contents: fs
            .readFileSync("app/config.ts", "utf8")
            .replace(/export const SHARED_SITE.*/m, (x) =>
              shared
                ? "export const SHARED_SITE:string=" + JSON.stringify(shared)
                : x,
            ),
          loader: "ts",
        }));
      },
    },
  ],
});
const hash = createHash("sha256");
for (const f of fs.readdirSync("dist").sort())
  hash.update(fs.readFileSync("dist/" + f));
fs.writeFileSync(
  "dist/sw.js",
  fs
    .readFileSync("public/sw.js", "utf8")
    .replace("__BUILD__", hash.digest("hex").slice(0, 12)),
);
if (process.argv.includes("--serve")) {
  const ctx = await esbuild.context({ entryPoints: [], write: false });
  const { port } = await ctx.serve({
    host: "127.0.0.1",
    port: 5180,
    servedir: "dist",
  });
  console.log("http://127.0.0.1:" + port);
}
