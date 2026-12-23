// Builds the published site from the editable files in src/.
//
//   src/index.html, src/css, src/js, src/assets   <- edit these
//   index.html, counter-card.html (repo root)     <- generated, do not edit by hand
//
// The generated pages are single files with the CSS, scripts and images inlined, so they
// work on hosts and showcase platforms that only serve the root index.html.
// Run after every change (for example the weekly stock update):   node build-single.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const src = join(root, "src");
const read = (p) => readFileSync(join(src, p), "utf8");
const dataUri = (p, mime) => `data:${mime};base64,${readFileSync(join(src, p)).toString("base64")}`;
const safeJs = (js) => js.replace(/<\/script/gi, "<\\/script"); // keep inlined code from closing its own tag
const banner = "<!-- GENERATED FILE. Edit the files in src/ and run: node build-single.mjs -->\n";

const favicon = dataUri("assets/favicon.svg", "image/svg+xml");
const photo = dataUri("assets/pharmacist.svg", "image/svg+xml");
const scripts = {
  "js/data.js": read("js/data.js").replace(/assets\/pharmacist\.svg/g, () => photo),
};

function inline(html) {
  return html
    .replace(/<!doctype html>\s*/i, (m) => m + banner)
    .replace(/<link rel="icon"[^>]*>/, () => `<link rel="icon" href="${favicon}" type="image/svg+xml">`)
    .replace(/<link rel="stylesheet" href="css\/styles\.css">/, () => `<style>\n${read("css/styles.css")}\n</style>`)
    .replace(/<script src="([^"]+)"><\/script>/g, (_, file) => `<script>\n${safeJs(scripts[file] ?? read(file))}\n</script>`);
}

// The printable counter card, as one file. "← Website" closes the tab it opened in.
const card = inline(read("counter-card.html"))
  .replace(/<a class="back" href="index\.html">/, () => `<a class="back" href="#" onclick="window.close();return false">`);

// Main page: the counter card travels inside it and opens from memory, so the page
// works even where a second file cannot be reached.
const opener = `
<script>
(function () {
  var html = ${JSON.stringify(card).replace(/<\//g, "<\\/")};
  var link = document.querySelector('a[href="counter-card.html"]');
  if (link) link.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
})();
</script>`;

const page = inline(read("index.html")).replace("</body>", () => `${opener}\n</body>`);

writeFileSync(join(root, "index.html"), page);
writeFileSync(join(root, "counter-card.html"), card);

// Look only at the markup (not inlined code) for anything that still needs a separate file.
// counter-card.html is expected: the script above swaps that link when the page loads.
const markup = page.replace(/<script[\s\S]*?<\/script>/g, "");
const leftovers = (markup.match(/(?:src|href)="(?!https?:|data:|#|tel:|mailto:|blob:)[^"]+"/g) || []).filter((m) => !m.includes("counter-card.html"));
console.log(`index.html  ${(page.length / 1024).toFixed(0)} KB (single file)`);
console.log(leftovers.length ? `Still pointing at local files: ${leftovers.join(", ")}` : "No local file references left.");
