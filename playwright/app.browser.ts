import { test, expect } from "@playwright/test";

test.describe("Sangrai Nusantara Roastery Browser E2E", () => {
  test("homepage renders brand heading, catalog CTA, and health endpoint", async ({
    page,
    request,
  }) => {
    const healthRes = await request.get("/api/health");
    expect(healthRes.ok()).toBe(true);
    const healthJson = await healthRes.json();
    expect(["ok", "degraded"]).toContain(healthJson.status);

    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.getByRole("link", { name: /Belanja Sekarang|Shop Now/i })).toBeVisible();
  });

  test("404 fallback page renders cleanly for unknown routes", async ({
    page,
  }) => {
    const response = await page.goto("/route-does-not-exist-404");
    expect(response?.status()).toBe(404);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator('a[href="/"]')).toBeVisible();
  });

  test("catalog page renders products and supports filtering", async ({
    page,
  }) => {
    await page.goto("/produk");
    await expect(page.locator("h1")).toBeVisible();
    await page.getByPlaceholder(/Cari asal kopi/i).fill("Kintamani");
    await expect(page.getByText("Bali Kintamani Honey Citrus")).toBeVisible();
  });
});
