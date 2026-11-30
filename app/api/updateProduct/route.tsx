import { NextRequest, NextResponse } from "next/server";
import { db, authenticate } from "@/lib/database";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);

        const id = searchParams.get("id");
        const brand = searchParams.get("brand");
        const model = searchParams.get("model");
        const price = searchParams.get("price");
        const description = searchParams.get("description");

        if (
            !id ||
            !brand ||
            !model?.trim() ||
            !price?.trim() ||
            !description?.trim()
        ) {
            return NextResponse.json(
                { error: "All fields are required" },
                { status: 400 }
            );
        }

        if (!["Dell", "Lenovo", "Acer"].includes(brand)) {
            return NextResponse.json(
                { error: "Choose Dell, Lenovo or Acer" },
                { status: 400 }
            );
        }

        const numericPrice = Number(price);

        if (
            !Number.isFinite(numericPrice) ||
            numericPrice < 0.01 ||
            Math.abs(numericPrice * 100 - Math.round(numericPrice * 100)) >
            0.000001
        ) {
            return NextResponse.json(
                { error: "Enter a positive price with at most two decimal places" },
                { status: 400 }
            );
        }

        await authenticate();

        const product = await db.collection("products").update(id, {
            brand,
            model: model.trim(),
            price: numericPrice,
            description: description.trim(),
        });

        return NextResponse.json(product);
    } catch (error) {
        console.error("Failed to update product:", error);

        return NextResponse.json(
            { error: "Failed to update product" },
            { status: 500 }
        );
    }
}