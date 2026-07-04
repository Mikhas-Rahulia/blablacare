import { chromium, devices } from "playwright";
import { createServer } from "http";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const outDir = join(root, "docs", "screenshots", "mobile");

/** Samsung Galaxy S26 Ultra — true mobile emulation (not desktop resize). */
const SAMSUNG_S26_ULTRA = {
  ...devices["Galaxy S24 Ultra"],
  userAgent:
    "Mozilla/5.0 (Linux; Android 16; SM-S948B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  viewport: { width: 412, height: 891 },
  screen: { width: 412, height: 891 },
  deviceScaleFactor: 3.5,
  isMobile: true,
  hasTouch: true,
  defaultBrowserType: "chromium",
};

const MIME = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".png": "image/png",
};

function startStaticServer(port) {
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      const path = req.url === "/" ? "/index.html" : req.url.split("?")[0];
      const file = join(root, path.replace(/^\//, ""));
      try {
        const data = readFileSync(file);
        const ext = path.slice(path.lastIndexOf("."));
        res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
        res.end(data);
      } catch {
        res.writeHead(404);
        res.end("Not found");
      }
    });
    server.listen(port, () => resolve(server));
  });
}

async function captureScreenshots() {
  const port = 3765;
  const server = await startStaticServer(port);
  const baseUrl = `http://127.0.0.1:${port}`;

  const browser = await chromium.launch();
  const context = await browser.newContext(SAMSUNG_S26_ULTRA);
  const page = await context.newPage();

  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);

  const shots = [
    { name: "01-browse-rides", tab: "browse", action: null },
    { name: "02-browse-filters-women", tab: "browse", action: async (p) => {
      await p.check("#filterWomen");
      await p.waitForTimeout(300);
    }},
    { name: "03-create-ride", tab: "create", action: null },
    { name: "04-ride-swap", tab: "swap", action: null },
    { name: "05-carma-dashboard", tab: "carma", action: null },
  ];

  for (const shot of shots) {
    await page.click(`.tab[data-tab="${shot.tab}"]`);
    await page.waitForTimeout(400);
    if (shot.action) await shot.action(page);

    await page.screenshot({
      path: join(outDir, `${shot.name}.png`),
      fullPage: true,
    });
  }

  await browser.close();
  server.close();
  console.log(`Saved ${shots.length} mobile screenshots to docs/screenshots/mobile/`);
}

captureScreenshots().catch((err) => {
  console.error(err);
  process.exit(1);
});
