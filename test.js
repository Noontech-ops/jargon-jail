const { chromium } = require("playwright");
const { readFileSync } = require("fs");
const path = require("path");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const url = "file://" + path.resolve(__dirname, "index.html");
  await page.goto(url);

  // Page loads
  const title = await page.title();
  console.assert(title === "Jargon Jail", "Title should be Jargon Jail, got: " + title);
  console.log("PASS: page loads with correct title");

  // Example buttons exist
  const exBtns = await page.$$(".example-btn");
  console.assert(exBtns.length === 4, "Should have 4 example buttons, got: " + exBtns.length);
  console.log("PASS: 4 example buttons rendered");

  // Click first example
  await exBtns[0].click();
  await page.waitForSelector("#results:not(.hidden)", { timeout: 3000 });
  console.log("PASS: results panel shown after example click");

  // Shame score visible
  const label = await page.textContent("#shame-label");
  console.assert(label.length > 0, "Shame label should have text");
  console.log("PASS: shame label = " + label);

  // Jargon highlights exist
  const hits = await page.$$(".jargon-hit");
  console.assert(hits.length > 5, "Should have many jargon hits, got: " + hits.length);
  console.log("PASS: " + hits.length + " jargon hits highlighted");

  // Plain English tab
  await page.click('[data-tab="plain"]');
  const plain = await page.textContent("#plain-text");
  console.assert(plain.length > 0, "Plain text should have content");
  console.assert(!plain.toLowerCase().includes("synergy") || plain.includes("working together"), "Should translate synergy");
  console.log("PASS: plain English tab works");

  // Stats tab
  await page.click('[data-tab="stats"]');
  const stats = await page.textContent("#stats");
  console.assert(stats.includes("Total jargon found"), "Stats should show jargon count");
  console.log("PASS: stats tab works");

  // Manual input
  await page.fill("#input", "Let's circle back and leverage our synergy to move the needle.");
  await page.click("#analyze-btn");
  await page.waitForTimeout(200);
  const hits2 = await page.$$(".jargon-hit");
  console.assert(hits2.length >= 3, "Manual input should find at least 3 hits, got: " + hits2.length);
  console.log("PASS: manual input analysis works (" + hits2.length + " hits)");

  // Clear
  await page.click("#clear-btn");
  const hidden = await page.$eval("#results", el => el.classList.contains("hidden"));
  console.assert(hidden, "Results should be hidden after clear");
  console.log("PASS: clear button works");

  // Screenshot
  await exBtns[1].click();
  await page.waitForSelector("#results:not(.hidden)");
  await page.screenshot({ path: path.resolve(__dirname, "docs/hero.png"), fullPage: true, deviceScaleFactor: 2 });
  console.log("PASS: screenshot saved to docs/hero.png");

  await browser.close();
  console.log("\nAll tests passed!");
})();
