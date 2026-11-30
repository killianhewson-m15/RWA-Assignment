import { NextResponse } from "next/server";
import { db, authenticate } from "@/lib/database";

export async function GET() {
    try {
        await authenticate();

        const products = await db.collection("products").getFullList({
            sort: "brand,model",
        });

        return NextResponse.json(products);
    } catch (error) {
        console.error("Failed to fetch products:", error);

        return NextResponse.json(
            { error: "Failed to fetch products" },
            { status: 500 }
        );
    }
}