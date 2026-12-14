// Run with Node + an installed Playwright Chromium. No application, speech or network access.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

async function test() {
    const html = fs.readFileSync(path.join(__dirname, "../vocabulary-app.html"), "utf8");
    const storage = html.slice(html.indexOf("const DB_NAME ="), html.indexOf("// Main Application"));
    assert.match(storage, /function importAllData/);
    const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE });
    try {
        const page = await browser.newPage({ serviceWorkers: "block" });
        await page.route("**/*", route => route.fulfill({ contentType: "text/html", body: "<body></body>" }));
        await page.goto("https://fixture.invalid/");
        await page.addScriptTag({ content: storage });
        const result = await page.evaluate(async () => {
            await initDB();
            const old = {version: 1, progress: [{word: "old", learned: true}],
                statistics: [{date: "2026-12-01", wordsLearned: 1, wordsReviewed: 0}]};
            const fresh = {version: 1, progress: [{word: "one"}, {word: "two"}], statistics: []};
            const checks = [];
            const snapshot = async () => {
                const {progress, statistics} = await exportAllData();
                return JSON.stringify({progress, statistics});
            };
            for (const [tag, sample] of [
                ["missing arrays", {version:1}],
                ["bad word", {...fresh, progress:[{word:" "}]}],
                ["bad date", {...fresh, statistics:[{date:"2025-02-30"}]}],
                ["duplicate", {...fresh, progress:[{word:"same"}, {word:"same"}]}],
                ["sync exception", fresh], ["async abort", fresh]
            ]) {
                await importAllData(old);
                const before = await snapshot();
                const put = IDBObjectStore.prototype.put;
                let failed = false;
                IDBObjectStore.prototype.put = function(row) {
                    if (row.word === "two" && tag === "sync exception") throw new Error("fixture");
                    const req = put.call(this, row);
                    if (row.word === "two" && tag === "async abort") {
                        req.onsuccess = () => this.transaction.abort();
                    }
                    return req;
                };
                try {
                    await Promise.race([importAllData(sample), new Promise((_, reject) =>
                        setTimeout(() => reject(new Error("never settled")), 1200))]);
                } catch (error) {
                    failed = error.message !== "never settled";
                } finally {
                    IDBObjectStore.prototype.put = put;
                }
                checks.push([tag, failed && before === await snapshot()]);
            }
            await importAllData(fresh);
            checks.push(["valid import", (await getAllProgress()).map(p => p.word).join() === "one,two"
                && !(await exportAllData()).statistics.length]);
            return checks;
        });
        for (const [name, passed] of result) console.log(name, passed ? "PASS" : "FAIL");
        assert.ok(result.every(([, passed]) => passed));
    } finally {
        await browser.close();
    }
}
test().catch(error => { console.error(error); process.exitCode = 1; });
