import { test, expect } from "@playwright/test";

test("homepage displays the cached content and laptop image", async ({
                                                                       page,
                                                                     }) => {
  await page.goto("/");

  await expect(
      page.getByRole("heading", {
        name: "Laptop Management",
        exact: true,
      })
  ).toBeVisible();

  await expect(
      page.getByRole("heading", { name: "Welcome", exact: true })
  ).toBeVisible();

  const image = page.getByRole("img", { name: "Laptop", exact: true });

  await expect(image).toBeVisible();

  await expect
      .poll(() =>
          image.evaluate(
              (element) => (element as HTMLImageElement).naturalWidth
          )
      )
      .toBeGreaterThan(0);
});

test("products page displays a laptop from PocketBase", async ({ page }) => {
  await page.goto("/products");

  await expect(
      page.getByRole("heading", { name: "Products", exact: true })
  ).toBeVisible();

  await expect(
      page.getByRole("heading", { name: "Dell XPS 13", exact: true })
  ).toBeVisible();

  await expect(page.getByRole("article")).toHaveCount(10);
});

test("add laptop page opens from the catalogue", async ({ page }) => {
  await page.goto("/products");

  await page.getByRole("link", { name: "Add laptop", exact: true }).click();

  await expect(page).toHaveURL(/\/products\/add$/);

  await expect(page.getByLabel("Brand", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Model", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Price (€)", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Description", { exact: true })).toBeVisible();
});

test("empty laptop input is rejected", async ({ page }) => {
    await page.goto("/products/add");

    const responsePromise = page.waitForResponse(
        (response) =>
            response.url().includes("/api/addProduct?") &&
            response.request().method() === "GET"
    );

    await page.getByRole("button", {
        name: "Add laptop",
        exact: true,
    }).click();

    const response = await responsePromise;

    expect(response.status()).toBe(400);

    await expect(
        page.locator('p[role="alert"]')
    ).toHaveText("All fields are required");
});