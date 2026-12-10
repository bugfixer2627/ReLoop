import { spawn, type ChildProcess } from "node:child_process";
import { createServer, type Server } from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, type Browser, type Page } from "playwright";
import { demoBundle } from "@/lib/fixtures/demo";
import { portfolioCases } from "@/lib/fixtures/portfolio-demo";

const credentialVariable = /^(?:NEXT_PUBLIC_|SUPABASE_|LLM_|OPENAI_|TRANSCRIPTION_|DATABASE_|DEMO_ACCESS_TOKEN$)/i;
const demoNotice = "Portfolio demo · Sample data · Live services disabled";

async function listen(server: Server) {
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Test server has no TCP address.");
  return address.port;
}

function close(server: Server) {
  return new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
}

async function verifyProtection(page: Page, base: string, configured: boolean) {
  await page.goto(base + "/dashboard");
  await page.getByRole("heading", { name: "Workspace sign-in required" }).waitFor();
  for (const method of ["GET", "POST"]) {
    const response = await page.request.fetch(base + "/api/cases", {
      method, headers: { origin: base }, ...(method === "POST" && { data: {} }),
    });
    expect(response.status(), method).toBe(configured ? 401 : 503);
  }
  const response = await page.request.get(base + "/api/auth/session");
  expect(await response.json()).toMatchObject({ ok: true, data: { authenticated: false } });
}

describe.skipIf(process.env.RELOOP_DEMO_BROWSER !== "1")("production portfolio demo", () => {
  let browser: Browser;
  let trap: Server;
  let serviceUrl: string;
  let serviceRequests: string[] = [];

  beforeAll(async () => {
    trap = createServer((request, response) => {
      serviceRequests.push(request.url ?? "/");
      response.writeHead(500).end("Unexpected service call");
    });
    serviceUrl = "http://127.0.0.1:" + await listen(trap);
    browser = await chromium.launch({ channel: process.env.RELOOP_BROWSER_CHANNEL, headless: true });
  });

  afterAll(async () => {
    await browser?.close();
    if (trap?.listening) await close(trap);
  });

  async function start(configured: boolean) {
    const reservation = createServer();
    const port = await listen(reservation);
    await close(reservation);
    const base = "http://127.0.0.1:" + port;
    // Next normally loads .env.* on startup. Keep the test environment isolated from local credentials.
    const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !credentialVariable.test(key)));
    const fixtureEnv = configured ? {
      SUPABASE_URL: serviceUrl, SUPABASE_SERVICE_ROLE_KEY: "isolated-browser-fixture-key",
      LLM_PROVIDER: "openai_compatible", LLM_BASE_URL: serviceUrl + "/v1",
      LLM_API_KEY: "isolated-browser-fixture-key", LLM_MODEL: "fixture-model",
      TRANSCRIPTION_PROVIDER: "openai_compatible", TRANSCRIPTION_BASE_URL: serviceUrl + "/v1",
      TRANSCRIPTION_API_KEY: "isolated-browser-fixture-key", TRANSCRIPTION_MODEL: "fixture-model",
    } : {};
    const next: ChildProcess = spawn(process.execPath, [
      "node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port),
    ], {
      env: { ...env, ...fixtureEnv, NODE_ENV: "production", __NEXT_PROCESSED_ENV: "true", NO_PROXY: "localhost,127.0.0.1" },
      stdio: ["ignore", "pipe", "pipe"], windowsHide: true,
    });
    let output = "";
    next.stdout?.on("data", chunk => { output += chunk; });
    next.stderr?.on("data", chunk => { output += chunk; });
    next.on("error", error => { output += error.message; });
    try {
      for (let attempt = 0; attempt < 60; attempt++) {
        if (next.exitCode !== null) break;
        try { if ((await fetch(base + "/demo")).ok) return { base, next }; } catch { /* Wait for startup. */ }
        await new Promise(resolve => setTimeout(resolve, 250));
      }
      throw new Error("The local production server did not start.\n" + output);
    } catch (error) {
      next.kill();
      throw error;
    }
  }

  it.each([
    { configured: false, viewport: { width: 1440, height: 1000 }, device: "desktop" },
    { configured: true, viewport: { width: 390, height: 844 }, device: "mobile" },
  ])("works on $device with service settings configured=$configured", async ({ configured, viewport, device }) => {
    serviceRequests = [];
    const { base, next } = await start(configured);
    const context = await browser.newContext({ viewport, timezoneId: 'America/Los_Angeles' });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(8_000);
      async function verifyViewport() {
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
      }
      const external: string[] = [];
      const workspaceRequests: string[] = [];
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      page.on("request", request => {
        const url = new URL(request.url());
        if (url.pathname.startsWith("/api/") && page.url().startsWith(base + "/demo")) {
          workspaceRequests.push(request.method() + " " + url.pathname);
        }
      });
      await context.route("**/*", async route => {
        const url = new URL(route.request().url());
        if (url.origin !== base) {
          external.push(url.origin + url.pathname);
          await route.abort();
        } else {
          await route.continue();
        }
      });

      if (device === "desktop") {
        await page.goto(base + "/login");
        await page.locator('form input[type="password"]').waitFor();
        await page.getByText("Explore ReLoop with sample data. No account required.", { exact: true }).waitFor();
        await page.getByRole("link", { name: "Explore Demo", exact: true }).click();
      } else {
        await page.goto(base + "/demo");
      }
      await page.waitForURL("**/demo");
      await page.locator(".demo-context").getByText(demoNotice, { exact: true }).waitFor();
      await page.locator(".case-list-panel").getByRole("row").nth(4).waitFor();
      await verifyViewport();
      expect(await page.locator(".metric-value").allTextContents()).toEqual(["4", "1", "2", "1"]);
      await page.getByRole("button", { name: "90 days", exact: true }).click();
      await page.getByText("View daily counts", { exact: true }).click();
      expect(await page.locator(".chart-data tbody tr").count()).toBe(90);
      await verifyViewport();
      if (device === "desktop") {
        await page.getByRole("search").locator("input").fill("full brightness");
        await page.getByRole("search").getByRole("button").click();
        await page.locator(".case-list-panel tbody tr").waitFor();
        expect(await page.locator(".case-list-panel tbody tr").count()).toBe(1);
        expect(new URL(page.url()).search).toBe("");
      }

      async function navigate(icon: string) {
        if (device === "mobile") await page.getByRole("button", { name: "Menu", exact: true }).click();
        await page.locator(`nav [data-nav="${icon}"]`).click();
      }
      await page.getByRole("link", { name: "View sample feedback", exact: true }).click();
      await page.getByRole("heading", { name: "Customer feedback (unverified)", exact: true }).waitFor();
      await page.getByRole("heading", { name: "Merchant instruction", exact: true }).waitFor();
      expect(await page.locator("main form:not([role=search])").count()).toBe(0);
      await page.getByRole("link", { name: "Open investigation", exact: true }).click();
      await page.getByText("Saved investigation summary", { exact: true }).waitFor();
      await page.getByText(/Customer feedback is an unverified observation/).waitFor();
      expect(await page.getByRole("button", { name: /run investigation|generate|transcribe|translate/i }).count()).toBe(0);

      await page.locator(".workflow-links").getByRole("link", { name: "Rules & sources", exact: true }).click();
      await page.getByRole("heading", { name: "Rules & sources", exact: true }).waitFor();
      expect(await page.locator('main a[href^="http"]').count()).toBe(0);
      await navigate("file");
      await page.getByText("4 matching cases", { exact: true }).waitFor();
      await verifyViewport();
      await page.locator('.case-filters select[name="status"]').selectOption("pending_review");
      await page.getByRole("button", { name: "Apply filters", exact: true }).click();
      await page.getByText("2 matching cases", { exact: true }).waitFor();
      const changed = portfolioCases[2].case.id;
      await page.getByText("Changes requested", { exact: true }).waitFor();
      await page.getByRole("link", { name: "Open case " + changed, exact: true }).click();
      await page.waitForURL("**/demo/cases/" + changed + "/detail");
      await page.reload();
      await page.getByRole("heading", { name: "Case timeline", exact: true }).waitFor();
      await navigate("shield");
      await page.waitForURL("**/demo/cases/" + changed + "/fix");
      await page.reload();
      await page.getByText(/Generation, revision and review submissions are unavailable/).waitFor();
      await page.getByText("Your lamp runtime question", { exact: true }).waitFor();
      await page.getByRole("button", { name: "Shopify US", exact: true }).click();
      await page.getByText("Rechargeable desk lamp — tested runtime", { exact: true }).waitFor();
      await page.getByRole("button", { name: "Amazon Germany", exact: true }).click();
      await page.getByText("Wiederaufladbare Schreibtischlampe", { exact: true }).waitFor();
      await page.getByText(/Sample reviewer requested source verification/).waitFor();
      await page.getByRole("button", { name: /v1 · Previous draft/ }).last().click();
      await page.getByText("Internal correction brief — rechargeable desk lamp", { exact: true }).waitFor();
      await page.getByRole("button", { name: "Alibaba International", exact: true }).click();
      await page.getByText("Rechargeable desk lamp — wholesale specification", { exact: true }).waitFor();
      expect(await page.getByRole("button", { name: /submit revision|confirm & save|create German listing draft|generate listing/i }).count()).toBe(0);

      if (device === "mobile") {
        await page.getByRole("button", { name: "Menu", exact: true }).click();
        await page.getByRole("dialog").getByRole("link", { name: "Settings", exact: true }).click();
        await verifyViewport();
      } else {
        await page.locator(".profile-control > summary").click();
        await page.getByRole("link", { name: "Settings", exact: true }).click();
      }
      await page.getByRole("heading", { name: "Workspace settings", exact: true }).waitFor();
      await page.getByRole("button", { name: "切换为中文", exact: true }).click();
      await page.getByRole("heading", { name: "工作区设置", exact: true }).waitFor();
      await page.getByRole("button", { name: "Switch to English", exact: true }).click();
      expect(await context.cookies()).toEqual([]);
      expect(workspaceRequests).toEqual([]);
      expect(external).toEqual([]);
      expect(errors).toEqual([]);
      await page.locator(".demo-context").getByRole("link", { name: "Exit demo", exact: true }).click();
      await page.waitForURL("**/login");
      expect((await page.request.get(base + "/demo/cases/" + demoBundle.case.id)).status()).toBe(404);
      await verifyProtection(page, base, configured);
      expect(serviceRequests).toEqual([]);
    } finally {
      await context.close();
      next.kill();
    }
  }, 60_000);
});
