// writes the page text into dist/index.html
// so it reads without javascript
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "vite";

const vite = await createServer({ server: { middlewareMode: true }, appType: "custom" });
try {
  const { render } = await vite.ssrLoadModule("/src/prerender.tsx");
  const page = await readFile("dist/index.html", "utf8");
  if (!page.includes("<!--app-->")) throw new Error("dist/index.html has no <!--app--> slot");
  await writeFile("dist/index.html", page.replace("<!--app-->", () => render()));
} finally {
  await vite.close();
}
