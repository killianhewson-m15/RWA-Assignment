import { NextRequest, NextResponse } from "next/server";
import { db, authenticate } from "@/lib/database";

export async function DELETE(request: NextRequest) {
    try {
        const id = request.nextUrl.searchParams.get("id");

        if (!id) {
            return NextResponse.json(
                { error: "ID is required" },
                { status: 400 }
            );
        }

        await authenticate();

        await db.collection("products").delete(id);

        return NextResponse.json({
            message: "Product deleted successfully",
        });
    } catch (error) {
        console.error("Failed to delete product:", error);

        return NextResponse.json(
            { error: "Failed to delete product" },
            { status: 500 }
        );
    }
}