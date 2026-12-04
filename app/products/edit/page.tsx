"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function EditProductPage() {
    const [id, setId] = useState("");
    const [brand, setBrand] = useState("");
    const [model, setModel] = useState("");
    const [price, setPrice] = useState("");
    const [description, setDescription] = useState("");

    const [loading, setLoading] = useState(true);
    const [loaded, setLoaded] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        async function getProduct() {
            const params = new URLSearchParams(window.location.search);
            const productId = params.get("id");

            if (!productId) {
                setError("No product ID was provided.");
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(
                    `/api/getOne?${new URLSearchParams({ id: productId })}`,
                    {
                        cache: "no-store",
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    setError(data.error || "Failed to fetch product");
                    return;
                }

                setId(data.id);
                setBrand(data.brand);
                setModel(data.model);
                setPrice(String(data.price));
                setDescription(data.description);
                setLoaded(true);
            } catch {
                setError("Unable to load the laptop. Please try again.");
            } finally {
                setLoading(false);
            }
        }

        getProduct();
    }, []);

    async function saveData() {
        setError("");
        setMessage("");
        setSaving(true);

        try {
            const params = new URLSearchParams({
                id,
                brand,
                model,
                price,
                description,
            });

            const response = await fetch(`/api/updateProduct?${params}`, {
                method: "GET",
                cache: "no-store",
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || "Failed to update laptop");
                return;
            }

            setMessage("Laptop updated successfully.");
        } catch {
            setError("Unable to update the laptop. Please try again.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="page">
            <p className="eyebrow">LAPTOP MANAGEMENT</p>

            <h1>Edit laptop</h1>

            <p className="description">
                Update the selected laptop’s information.
            </p>

            {loading && <p role="status">Loading laptop...</p>}

            {error && <p role="alert">{error}</p>}

            {message && <p role="status">{message}</p>}

            {loaded && (
                <div className="card productForm">
                    <label htmlFor="brand">Brand</label>
                    <select
                        id="brand"
                        value={brand}
                        onChange={(event) => setBrand(event.target.value)}
                    >
                        <option value="">Choose a brand</option>
                        <option value="Dell">Dell</option>
                        <option value="Lenovo">Lenovo</option>
                        <option value="Acer">Acer</option>
                    </select>

                    <label htmlFor="model">Model</label>
                    <input
                        id="model"
                        value={model}
                        onChange={(event) => setModel(event.target.value)}
                    />

                    <label htmlFor="price">Price (€)</label>
                    <input
                        id="price"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={price}
                        onChange={(event) => setPrice(event.target.value)}
                    />

                    <label htmlFor="description">Description</label>
                    <textarea
                        id="description"
                        rows={4}
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                    />

                    <button
                        className="button"
                        type="button"
                        onClick={saveData}
                        disabled={saving}
                    >
                        {saving ? "Saving..." : "Save changes"}
                    </button>

                    <Link href="/products">Back to products</Link>
                </div>
            )}

            {!loaded && !loading && (
                <Link href="/products">Back to products</Link>
            )}
        </section>
    );
}