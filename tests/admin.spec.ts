import { test, expect } from "@playwright/test";

test("brand counts match the products in PocketBase", async ({ request }) => {
    const productsResponse = await request.get("/api/getAllProducts");
    expect(productsResponse.ok()).toBeTruthy();

    const products: { brand: string }[] = await productsResponse.json();

    const countsResponse = await request.get("/api/getBrandCounts");
    expect(countsResponse.ok()).toBeTruthy();

    const data = await countsResponse.json();

    const expectedCounts = ["Dell", "Lenovo", "Acer"].map(
        (brand) => products.filter((product) => product.brand === brand).length
    );

    expect(data.labels).toEqual(["Dell", "Lenovo", "Acer"]);
    expect(data.counts).toEqual(expectedCounts);
});

test("admin page renders both charts and matching totals", async ({
                                                                      page,
                                                                  }) => {
    const responsePromise = page.waitForResponse(
        (response) =>
            response.url().includes("/api/getBrandCounts") &&
            response.request().method() === "GET"
    );

    await page.goto("/admin");

    const response = await responsePromise;
    expect(response.ok()).toBeTruthy();

    const data = await response.json();

    await expect(
        page.getByRole("heading", {
            name: "Stock statistics",
            exact: true,
        })
    ).toBeVisible();

    const canvas = page.locator("#brandBarChart");
    await expect(canvas).toBeVisible();

    // Check Chart.js has created a chart with the API's data.
    await expect
        .poll(() =>
            page.evaluate(() => {
                const chartWindow = window as unknown as {
                    Chart?: {
                        getChart: (id: string) =>
                            | {
                            data: {
                                datasets: { data: number[] }[];
                            };
                        }
                            | undefined;
                    };
                };

                return chartWindow.Chart
                    ?.getChart("brandBarChart")
                    ?.data.datasets[0].data;
            })
        )
        .toEqual(data.counts);

    // Chartist renders SVG elements rather than a canvas.
    await expect(
        page.locator("#brandLineChart svg")
    ).toBeVisible();

    await expect(
        page.locator("#brandLineChart .ct-point")
    ).toHaveCount(data.labels.length);

    const totals = page.locator(".chartCard").filter({
        has: page.getByRole("heading", {
            name: "Stock totals",
            exact: true,
        }),
    });

    for (let index = 0; index < data.labels.length; index++) {
        await expect(
            totals.getByText(
                `${data.labels[index]}: ${data.counts[index]}`,
                { exact: true }
            )
        ).toBeVisible();
    }
});

test("homepage displays the text returned by the Redis API", async ({
                                                                        page,
                                                                        request,
                                                                    }) => {
    const response = await request.get("/api/getRedisData");
    expect(response.ok()).toBeTruthy();

    const data = await response.json();

    expect(data.navigation.home).toBe("Home");
    expect(data.navigation.products).toBe("Products");

    await page.goto("/");

    await expect(
        page.getByRole("heading", {
            name: data.title,
            exact: true,
        })
    ).toBeVisible();

    await expect(
        page.getByText(data.welcomeText, { exact: true })
    ).toBeVisible();

    const navigation = page.getByRole("navigation", {
        name: "Main navigation",
    });

    await expect(
        navigation.getByRole("link", {
            name: data.navigation.home,
            exact: true,
        })
    ).toBeVisible();

    await expect(
        navigation.getByRole("link", {
            name: data.navigation.products,
            exact: true,
        })
    ).toBeVisible();
});