"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AddProductPage() {
    const router = useRouter();

    const [brand, setBrand] = useState("");
    const [model, setModel] = useState("");
    const [price, setPrice] = useState("");
    const [description, setDescription] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setSaving(true);

        try {
            const response = await fetch("/api/addProduct", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    brand,
                    model,
                    price: Number(price),
                    description,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to add laptop");
            }

            router.push("/products");
        } catch (error) {
            setError(
                error instanceof Error ? error.message : "Something went wrong"
            );
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="page">
            <p className="eyebrow">LAPTOP MANAGEMENT</p>
            <h1>Add laptop</h1>
            <p className="description">Add a laptop to the catalogue.</p>

            <form className="card productForm" onSubmit={handleSubmit}>
                <label htmlFor="brand">Brand</label>
                <select
                    id="brand"
                    value={brand}
                    onChange={(event) => setBrand(event.target.value)}
                    required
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
                    required
                />

                <label htmlFor="price">Price (€)</label>
                <input
                    id="price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={price}
                    onChange={(event) => setPrice(event.target.value)}
                    required
                />

                <label htmlFor="description">Description</label>
                <textarea
                    id="description"
                    rows={4}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    required
                />

                {error && <p role="alert">{error}</p>}

                <button className="button" type="submit" disabled={saving}>
                    {saving ? "Saving..." : "Add laptop"}
                </button>

                <Link href="/products">Cancel</Link>
            </form>
        </section>
    );
}