import { test, expect } from "@playwright/test";

test("a laptop can be added, viewed, edited and deleted", async ({
                                                                     page,
                                                                     request,
                                                                 }) => {
    const model = `Test laptop ${Date.now()}`;
    let productId = "";

    try {
        await page.goto("/products/add");

        await page.getByLabel("Brand", { exact: true }).selectOption("Acer");
        await page.getByLabel("Model", { exact: true }).fill(model);
        await page.getByLabel("Price (€)", { exact: true }).fill("599.99");
        await page
            .getByLabel("Description", { exact: true })
            .fill("Temporary laptop created by an automated test.");

        const createResponsePromise = page.waitForResponse(
            (response) =>
                response.url().includes("/api/addProduct?") &&
                response.request().method() === "GET"
        );

        await page
            .getByRole("button", { name: "Add laptop", exact: true })
            .click();

        const createResponse = await createResponsePromise;
        const createdProduct = await createResponse.json();

        // Retain the ID so cleanup can run if a later check fails.
        productId = createdProduct.id || "";

        expect(createResponse.status()).toBe(201);
        expect(productId).not.toBe("");

        await expect(
            page.getByText("Laptop added successfully.", { exact: true })
        ).toBeVisible();

        // Check the record was persisted in PocketBase.
        const savedResponse = await request.get("/api/getOne", {
            params: { id: productId },
        });

        expect(savedResponse.status()).toBe(200);

        const savedProduct = await savedResponse.json();

        expect(savedProduct.model).toBe(model);
        expect(savedProduct.brand).toBe("Acer");
        expect(savedProduct.price).toBe(599.99);

        await page.getByRole("link", {
            name: "Back to products",
            exact: true,
        }).click();

        const card = page.getByRole("article").filter({
            has: page.getByRole("heading", {
                name: `Acer ${model}`,
                exact: true,
            }),
        });

        await expect(card).toBeVisible();
        await card.getByRole("link", { name: "View details" }).click();

        await expect(
            page.getByRole("heading", {
                name: `Acer ${model}`,
                exact: true,
            })
        ).toBeVisible();

        await page.getByRole("link", {
            name: "Back to products",
            exact: true,
        }).click();

        await card.getByRole("link", { name: "Edit", exact: true }).click();

        await expect(
            page.getByLabel("Model", { exact: true })
        ).toHaveValue(model);

        await page.getByLabel("Price (€)", { exact: true }).fill("649.99");
        await page
            .getByLabel("Description", { exact: true })
            .fill("Description updated by the automated test.");

        await page.getByRole("button", {
            name: "Save changes",
            exact: true,
        }).click();

        await expect(
            page.getByText("Laptop updated successfully.", { exact: true })
        ).toBeVisible();

        await page.reload();

        await expect(
            page.getByLabel("Price (€)", { exact: true })
        ).toHaveValue("649.99");

        await expect(
            page.getByLabel("Description", { exact: true })
        ).toHaveValue("Description updated by the automated test.");

        await page.getByRole("link", {
            name: "Back to products",
            exact: true,
        }).click();

        await card.getByRole("button", {
            name: `Delete Acer ${model}`,
            exact: true,
        }).click();

        await expect(card).toHaveCount(0);

        const deletedResponse = await request.get("/api/getOne", {
            params: { id: productId },
        });

        expect(deletedResponse.status()).toBe(404);

        await page.reload();
        await expect(card).toHaveCount(0);

        productId = "";
    } finally {
        // Remove only this test's record if an earlier assertion failed.
        if (productId) {
            const cleanupResponse = await request.delete("/api/deleteProduct", {
                params: { id: productId },
            });

            expect(cleanupResponse.ok()).toBeTruthy();
        }
    }
});