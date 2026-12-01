import { NextResponse } from "next/server";
import { createClient } from "redis";

export async function GET() {
    const client = createClient({
        username: process.env.REDIS_USERNAME!,
        password: process.env.REDIS_PASSWORD!,
        socket: {
            host: process.env.REDIS_HOST!,
            port: Number(process.env.REDIS_PORT),
            connectTimeout: 5000,
            reconnectStrategy: false,
        },
    });

    client.on("error", (error) => {
        console.error("Redis Client Error:", error);
    });

    try {
        await client.connect();

        let result = await client.get("homepage");

        if (result === null) {
            const homepage = {
                eyebrow: "RICH WEB APPS",
                title: "Laptop Management",
                description:
                    "A product management system for Dell, Lenovo and Acer laptops.",
                welcomeTitle: "Welcome",
                welcomeText:
                    "Browse laptops, view their details, add new products, update existing products and remove products from the catalogue.",
            };

            await client.set("homepage", JSON.stringify(homepage));
        }

        let navigation = await client.get("navigation");

        if (navigation === null) {
            const labels = {
                home: "Home",
                products: "Products",
                signIn: "Sign in",
                signUp: "Sign up",
            };

            await client.set("navigation", JSON.stringify(labels));
        }

        result = await client.get("homepage");
        navigation = await client.get("navigation");

        if (result === null || navigation === null) {
            throw new Error("Page text was not found in Redis");
        }

        return NextResponse.json({
            ...JSON.parse(result),
            navigation: JSON.parse(navigation),
        });
    } catch (error) {
        console.error("Failed to get homepage text:", error);

        return NextResponse.json(
            { error: "Unable to load homepage text" },
            { status: 500 }
        );
    } finally {
        if (client.isOpen) {
            await client.quit();
        }
    }
}