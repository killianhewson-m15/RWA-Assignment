import { NextRequest, NextResponse } from "next/server";
import { db, authenticate } from "@/lib/database";

export async function GET(request: NextRequest) {
    try {
        await authenticate();

        const id = request.nextUrl.searchParams.get("id");

        if (!id) {
            return NextResponse.json(
                { error: "ID is required" },
                { status: 400 }
            );
        }

        const product = await db.collection("products").getOne(id);

        return NextResponse.json(product, {
            headers: {
                "Cache-Control": "no-store",
            },
        });
    } catch (error) {
        console.error("Failed to fetch product:", error);

        const status =
            error instanceof Error &&
            "status" in error &&
            error.status === 404
                ? 404
                : 500;

        return NextResponse.json(
            {
                error:
                    status === 404 ? "Product not found" : "Failed to fetch product",
            },
            { status }
        );
    }
}