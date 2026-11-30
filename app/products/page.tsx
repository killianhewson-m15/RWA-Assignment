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
    const [message, setMessage] = useState("");
    const [deletingId, setDeletingId] = useState("");

    async function getProducts() {
        setError("");

        try {
            const response = await fetch("/api/getAllProducts");

            if (!response.ok) {
                throw new Error("Failed to load products");
            }

            const data: Product[] = await response.json();
            setProducts(data);
        } catch {
            setError("Unable to load laptops. Please try refreshing the page.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getProducts();
    }, []);

    async function deleteProduct(id: string) {
        setError("");
        setMessage("");
        setDeletingId(id);

        try {
            const response = await fetch(
                `/api/deleteProduct?${new URLSearchParams({ id })}`,
                {
                    method: "DELETE",
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || "Failed to delete product");
                return;
            }

            setMessage("Laptop deleted successfully.");
            await getProducts();
        } catch {
            setError("Unable to delete the laptop. Please try again.");
        } finally {
            setDeletingId("");
        }
    }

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

            {message && <p role="status">{message}</p>}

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

                        <p className="productPrice">€{product.price}</p>

                        <div className="productActions">
                            <Link href={`/product?id=${product.id}`}>
                                View details
                            </Link>

                            <Link href={`/products/edit?id=${product.id}`}>
                                Edit
                            </Link>

                            <button
                                className="button"
                                type="button"
                                onClick={() => deleteProduct(product.id)}
                                disabled={deletingId !== ""}
                                aria-label={`Delete ${product.brand} ${product.model}`}
                            >
                                {deletingId === product.id ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}