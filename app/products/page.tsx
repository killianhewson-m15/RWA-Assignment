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

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadProducts() {
            try {
                const response = await fetch("/api/getAllProducts");

                if (!response.ok) {
                    throw new Error("Failed to load products.");
                }

                const data: Product[] = await response.json();
                setProducts(data);
            } catch {
                setError("Unable to load laptops. Please try refreshing the page.");
            } finally {
                setLoading(false);
            }
        }

        loadProducts();
    }, []);

    return (
        <section className="page">
            <p className="eyebrow">LAPTOP MANAGEMENT</p>

            <h1>Products</h1>

            <p className="description">
                Browse Dell, Lenovo and Acer laptops.
            </p>

            <div className="pageActions">
                <Link className="button" href="/products/add">
                    Add laptop
                </Link>
            </div>

            {loading && <p role="status">Loading laptops...</p>}

            {error && <p role="alert">{error}</p>}

            {!loading && !error && products.length === 0 && (
                <p>No laptops have been added yet.</p>
            )}

            <div className="productGrid">
                {products.map((product) => (
                    <article className="card productCard" key={product.id}>
                        <h2>
                            {product.brand} {product.model}
                        </h2>

                        <p>{product.description}</p>

                        <p className="productPrice">
                            {new Intl.NumberFormat("en-IE", {
                                style: "currency",
                                currency: "EUR",
                            }).format(product.price)}
                        </p>
                    </article>
                ))}
            </div>
        </section>
    );
}