import { test, expect } from "@playwright/test";

const invalidInputs = [
    {
        name: "missing model",
        changes: { model: "" },
        error: "All fields are required",
    },
    {
        name: "spaces-only model",
        changes: { model: "   " },
        error: "All fields are required",
    },
    {
        name: "missing description",
        changes: { description: "" },
        error: "All fields are required",
    },
    {
        name: "spaces-only description",
        changes: { description: "   " },
        error: "All fields are required",
    },
    {
        name: "missing brand",
        changes: { brand: "" },
        error: "All fields are required",
    },
    {
        name: "unsupported brand",
        changes: { brand: "Apple" },
        error: "Choose Dell, Lenovo or Acer",
    },
    {
        name: "missing price",
        changes: { price: "" },
        error: "All fields are required",
    },
    {
        name: "zero price",
        changes: { price: "0" },
        error: "Enter a positive price with at most two decimal places",
    },
    {
        name: "negative price",
        changes: { price: "-10" },
        error: "Enter a positive price with at most two decimal places",
    },
    {
        name: "non-numeric price",
        changes: { price: "hello" },
        error: "Enter a positive price with at most two decimal places",
    },
    {
        name: "excess decimal places",
        changes: { price: "599.999" },
        error: "Enter a positive price with at most two decimal places",
    },
];

for (const input of invalidInputs) {
    test(`adding rejects ${input.name}`, async ({ request }) => {
        const beforeResponse = await request.get("/api/getAllProducts");
        expect(beforeResponse.ok()).toBeTruthy();

        const before = await beforeResponse.json();

        const params = {
            brand: "Dell",
            model: `Validation test ${Date.now()}`,
            price: "599.99",
            description: "Temporary validation test.",
            ...input.changes,
        };

        let unexpectedId = "";

        try {
            const response = await request.get("/api/addProduct", {
                params,
            });

            const body = await response.json();

            if (response.status() === 201) {
                unexpectedId = body.id || "";
            }

            expect(response.status()).toBe(400);
            expect(body.error).toBe(input.error);

            const afterResponse = await request.get("/api/getAllProducts");
            expect(afterResponse.ok()).toBeTruthy();

            const after = await afterResponse.json();

            expect(after.map((product: { id: string }) => product.id).sort())
                .toEqual(
                    before.map((product: { id: string }) => product.id).sort()
                );
        } finally {
            // Remove an unexpectedly accepted test record.
            if (unexpectedId) {
                const cleanup = await request.delete("/api/deleteProduct", {
                    params: { id: unexpectedId },
                });

                expect(cleanup.ok()).toBeTruthy();
            }
        }
    });
}

test("single-product API rejects a missing ID", async ({ request }) => {
    const response = await request.get("/api/getOne");

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({
        error: "ID is required",
    });
});

test("single-product API returns 404 for an unknown ID", async ({
                                                                    request,
                                                                }) => {
    const response = await request.get("/api/getOne", {
        params: { id: "000000000000000" },
    });

    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({
        error: "Product not found",
    });
});

test("delete API rejects a missing ID", async ({ request }) => {
    const response = await request.delete("/api/deleteProduct");

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({
        error: "ID is required",
    });
});

test("invalid edits leave the saved laptop unchanged", async ({
                                                                  request,
                                                              }) => {
    let productId = "";

    const original = {
        brand: "Lenovo",
        model: `Edit validation ${Date.now()}`,
        price: "749.99",
        description: "Temporary record for edit validation.",
    };

    try {
        const createResponse = await request.get("/api/addProduct", {
            params: original,
        });

        const created = await createResponse.json();
        productId = created.id || "";

        expect(createResponse.status()).toBe(201);
        expect(productId).not.toBe("");

        for (const input of invalidInputs) {
            await test.step(`editing rejects ${input.name}`, async () => {
                const response = await request.get("/api/updateProduct", {
                    params: {
                        ...original,
                        ...input.changes,
                        id: productId,
                    },
                });

                expect(response.status()).toBe(400);

                const body = await response.json();
                expect(body.error).toBe(input.error);

                const savedResponse = await request.get("/api/getOne", {
                    params: { id: productId },
                });

                expect(savedResponse.status()).toBe(200);

                const saved = await savedResponse.json();

                expect(saved.brand).toBe(original.brand);
                expect(saved.model).toBe(original.model);
                expect(saved.price).toBe(749.99);
                expect(saved.description).toBe(original.description);
            });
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

test("update API rejects a missing ID", async ({ request }) => {
    const response = await request.get("/api/updateProduct", {
        params: {
            brand: "Dell",
            model: "Test model",
            price: "599.99",
            description: "Test description",
        },
    });

    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({
        error: "All fields are required",
    });
});