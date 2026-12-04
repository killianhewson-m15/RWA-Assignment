"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Product = {
    id: string;
    brand: string;
    model: string;
    price: number;
    description: string;
};

export default function ProductPage() {
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function getProduct() {
            const params = new URLSearchParams(window.location.search);
            const id = params.get("id");

            if (!id) {
                setError("No product ID was provided.");
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(
                    `/api/getOne?${new URLSearchParams({ id })}`,
                    {
                        cache: "no-store",
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    setError(data.error || "Failed to fetch product");
                    return;
                }

                setProduct(data);
            } catch {
                setError("Unable to load the laptop. Please try again.");
            } finally {
                setLoading(false);
            }
        }

        getProduct();
    }, []);

    return (
        <section className="page">
            <p className="eyebrow">LAPTOP MANAGEMENT</p>

            <h1>Laptop details</h1>

            <p className="description">
                View information about the selected laptop.
            </p>

            {loading && <p role="status">Loading laptop...</p>}

            {error && <p role="alert">{error}</p>}

            {product && (
                <article className="card productCard">
                    <h2>
                        {product.brand} {product.model}
                    </h2>

                    <p>{product.description}</p>

                    <p className="productPrice">€{product.price}</p>
                </article>
            )}

            <div className="pageActions">
                <Link href="/products">Back to products</Link>
            </div>
        </section>
    );
}