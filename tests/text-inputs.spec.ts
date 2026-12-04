import { test, expect } from "@playwright/test";

const textInputs = [
    {
        name: "short text",
        model: "X",
        description: "A",
    },
    {
        name: "long text",
        model: "Long model ".repeat(20).trim(),
        description: "Long description for testing. ".repeat(50).trim(),
    },
    {
        name: "numeric text",
        model: "123456",
        description: "9876543210",
    },
    {
        name: "punctuation and wildcards",
        model: "Model * ? % _ & +",
        description: "Symbols: ! @ # $ % ^ & * ( ) ' \" / \\",
    },
    {
        name: "Unicode text",
        model: "Éire 日本",
        description: "Café, laptop €599 and multilingual text.",
    },
    {
        name: "HTML-like text",
        model: "<b>Test model</b>",
        description: "<strong>This should remain plain text.</strong>",
    },
];

for (const input of textInputs) {
    test(`saves and displays ${input.name}`, async ({ page, request }) => {
        let productId = "";
        const model = `${input.model} ${Date.now()}`;

        try {
            const response = await request.get("/api/addProduct", {
                params: {
                    brand: "Dell",
                    model,
                    price: "599.99",
                    description: input.description,
                },
            });

            const created = await response.json();
            productId = created.id || "";

            expect(response.status()).toBe(201);
            expect(productId).not.toBe("");

            // Fetch again to verify persisted values.
            const savedResponse = await request.get("/api/getOne", {
                params: { id: productId },
            });

            expect(savedResponse.status()).toBe(200);

            const saved = await savedResponse.json();

            expect(saved.model).toBe(model);
            expect(saved.description).toBe(input.description);

            await page.goto(`/product?id=${productId}`);

            const card = page.getByRole("article");

            await expect(
                card.getByRole("heading", {
                    name: `Dell ${model}`,
                    exact: true,
                })
            ).toBeVisible();

            await expect(card.locator("p").first()).toHaveText(
                input.description
            );

            if (input.name === "HTML-like text") {
                await expect(card.locator("b, strong")).toHaveCount(0);
            }
        } finally {
            if (productId) {
                const cleanup = await request.delete("/api/deleteProduct", {
                    params: { id: productId },
                });

                expect(cleanup.ok()).toBeTruthy();
            }
        }
    });
}