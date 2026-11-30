"use client";

import { useState } from "react";
import Link from "next/link";

export default function AddProductPage() {
    const [brand, setBrand] = useState("");
    const [model, setModel] = useState("");
    const [price, setPrice] = useState("");
    const [description, setDescription] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [saving, setSaving] = useState(false);

    async function saveData() {
        setError("");
        setMessage("");
        setSaving(true);

        try {
            const params = new URLSearchParams({
                brand,
                model,
                price,
                description,
            });

            const response = await fetch(`/api/addProduct?${params}`, {
                method: "GET",
                cache: "no-store",
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || "Failed to add laptop");
                return;
            }

            setMessage("Laptop added successfully.");
            setBrand("");
            setModel("");
            setPrice("");
            setDescription("");
        } catch {
            setError("Unable to save the laptop. Please try again.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="page">
            <p className="eyebrow">LAPTOP MANAGEMENT</p>
            <h1>Add laptop</h1>
            <p className="description">Add a laptop to the catalogue.</p>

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

                {error && <p role="alert">{error}</p>}
                {message && <p role="status">{message}</p>}

                <button
                    className="button"
                    type="button"
                    onClick={saveData}
                    disabled={saving}
                >
                    {saving ? "Saving..." : "Add laptop"}
                </button>

                <Link href="/products">Back to products</Link>
            </div>
        </section>
    );
}