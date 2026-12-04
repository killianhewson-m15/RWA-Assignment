import { NextResponse } from "next/server";
import { db, authenticate } from "@/lib/database";

export async function GET() {
    try {
        await authenticate();

        const products = await db.collection("products").getFullList();

        let dell = 0;
        let lenovo = 0;
        let acer = 0;

        products.forEach((product) => {
            if (product.brand === "Dell") {
                dell++;
            } else if (product.brand === "Lenovo") {
                lenovo++;
            } else if (product.brand === "Acer") {
                acer++;
            }
        });

        return NextResponse.json({
            labels: ["Dell", "Lenovo", "Acer"],
            counts: [dell, lenovo, acer],
        });
    } catch (error) {
        console.error("Failed to fetch brand counts:", error);

        return NextResponse.json(
            { error: "Failed to fetch brand counts" },
            { status: 500 }
        );
    }
}