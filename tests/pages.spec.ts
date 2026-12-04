import { test, expect } from "@playwright/test";

test("details page shows an error when the ID is missing", async ({
                                                                      page,
                                                                  }) => {
    await page.goto("/product");

    await expect(page.locator('p[role="alert"]')).toHaveText(
        "No product ID was provided."
    );
});

test("details page shows an error for an unknown ID", async ({ page }) => {
    await page.goto("/product?id=000000000000000");

    await expect(page.locator('p[role="alert"]')).toHaveText(
        "Product not found"
    );
});

test("edit page shows an error when the ID is missing", async ({ page }) => {
    await page.goto("/products/edit");

    await expect(page.locator('p[role="alert"]')).toHaveText(
        "No product ID was provided."
    );

    await expect(
        page.getByRole("button", { name: "Save changes", exact: true })
    ).toHaveCount(0);
});

test("edit page shows an error for an unknown ID", async ({ page }) => {
    await page.goto("/products/edit?id=000000000000000");

    await expect(page.locator('p[role="alert"]')).toHaveText(
        "Product not found"
    );
});

test("mobile catalogue and add controls are usable", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/products");

    await expect(
        page.getByRole("heading", { name: "Dell XPS 13", exact: true })
    ).toBeVisible();

    await expect
        .poll(() =>
            page.evaluate(
                () => document.documentElement.scrollWidth <= window.innerWidth
            )
        )
        .toBe(true);

    await page.getByRole("link", {
        name: "Add laptop",
        exact: true,
    }).click();

    await page.getByLabel("Brand", { exact: true }).selectOption("Dell");
    await page.getByLabel("Model", { exact: true }).fill("Mobile test");

    await expect(
        page.getByLabel("Model", { exact: true })
    ).toHaveValue("Mobile test");

    const button = page.getByRole("button", {
        name: "Add laptop",
        exact: true,
    });

    await button.scrollIntoViewIfNeeded();

    // Check that another element, such as the fixed navigation,
    // does not prevent clicking the button. This does not submit.
    await button.click({ trial: true });
});