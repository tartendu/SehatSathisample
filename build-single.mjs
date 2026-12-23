// Builds dist/index.html: the whole site in ONE file (CSS, scripts and images inlined).
// Use it for hosts and showcase platforms that cannot serve the css/ js/ assets/ folders.
// Run again after every change to js/data.js:   node build-single.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(root, p), "utf8");
const dataUri = (p, mime) => `data:${mime};base64,${readFileSync(join(root, p)).toString("base64")}`;
const safeJs = (js) => js.replace(/<\/script/gi, "<\\/script"); // keep inlined code from closing its own tag

const favicon = dataUri("assets/favicon.svg", "image/svg+xml");
const photo = dataUri("assets/pharmacist.svg", "image/svg+xml");
const dataJs = read("js/data.js").replace(/assets\/pharmacist\.svg/g, () => photo);
const qrJs = read("js/vendor/qrcode.js");

function inline(html, scripts) {
  return html
    .replace(/<link rel="icon"[^>]*>/, () => `<link rel="icon" href="${favicon}" type="image/svg+xml">`)
    .replace(/<link rel="stylesheet" href="css\/styles\.css">/, () => `<style>\n${read("css/styles.css")}\n</style>`)
    .replace(/<script src="([^"]+)"><\/script>/g, (_, src) => `<script>\n${safeJs(scripts[src] ?? read(src))}\n</script>`);
}

const scripts = { "js/data.js": dataJs, "js/vendor/qrcode.js": qrJs };

// The printable counter card, also as one file. "← Website" just closes the tab it opened in.
const card = inline(read("counter-card.html"), scripts)
  .replace(/<a class="back" href="index\.html">/, () => `<a class="back" href="#" onclick="window.close();return false">`);

// Main page: the counter card travels inside it and opens from memory, so no second file is needed.
const opener = `
<script>
(function () {
  var html = ${JSON.stringify(card).replace(/<\//g, "<\\/")};
  var link = document.querySelector('a[href="counter-card.html"]');
  if (link) link.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
})();
</script>`;

const page = inline(read("index.html"), scripts).replace("</body>", () => `${opener}\n</body>`);

mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist/index.html"), page);
writeFileSync(join(root, "dist/counter-card.html"), card);

// Look only at the markup (not inlined code) for anything that still needs a separate file.
// counter-card.html is expected: the script above swaps that link when the page loads.
const markup = page.replace(/<script[\s\S]*?<\/script>/g, "");
const leftovers = (markup.match(/(?:src|href)="(?!https?:|data:|#|tel:|mailto:|blob:)[^"]+"/g) || []).filter((m) => !m.includes("counter-card.html"));
console.log(`dist/index.html  ${(page.length / 1024).toFixed(0)} KB`);
console.log(leftovers.length ? `Still pointing at local files: ${leftovers.join(", ")}` : "No local file references left.");
