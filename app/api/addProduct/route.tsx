import { NextRequest, NextResponse } from "next/server";
import { db, authenticate } from "@/lib/database";

export async function POST(request: NextRequest) {
  let data;

  try {
    data = await request.json();
  } catch {
    return NextResponse.json(
        { error: "Invalid JSON request" },
        { status: 400 }
    );
  }

  const brand = typeof data?.brand === "string" ? data.brand.trim() : "";
  const model = typeof data?.model === "string" ? data.model.trim() : "";
  const description =
      typeof data?.description === "string" ? data.description.trim() : "";
  const price = data?.price;

  if (!["Dell", "Lenovo", "Acer"].includes(brand)) {
    return NextResponse.json(
        { error: "Choose Dell, Lenovo or Acer" },
        { status: 400 }
    );
  }

  if (!model || !description) {
    return NextResponse.json(
        { error: "Model and description are required" },
        { status: 400 }
    );
  }

  if (
      typeof price !== "number" ||
      !Number.isFinite(price) ||
      price < 0.01 ||
      Math.abs(price * 100 - Math.round(price * 100)) > 0.000001
  ) {
    return NextResponse.json(
        { error: "Enter a positive price with at most two decimal places" },
        { status: 400 }
    );
  }

  try {
    await authenticate();

    const product = await db.collection("products").create({
      brand,
      model,
      price,
      description,
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("Failed to create product:", error);

    return NextResponse.json(
        { error: "Failed to create product" },
        { status: 500 }
    );
  }
}