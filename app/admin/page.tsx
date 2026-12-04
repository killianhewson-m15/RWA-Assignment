"use client";

import { useEffect, useState } from "react";
import Script from "next/script";

type BrandData = {
    labels: string[];
    counts: number[];
};

type ChartInstance = {
    destroy: () => void;
};

type ChartConstructor = new (
    canvas: HTMLCanvasElement,
    config: object
) => ChartInstance;

type LineChartInstance = {
    detach: () => void;
};

type LineChartConstructor = new (
    selector: string,
    data: object,
    options: object
) => LineChartInstance;

declare global {
    interface Window {
        Chart: ChartConstructor;
        Chartist: {
            Line: LineChartConstructor;
        };
    }
}

export default function AdminPage() {
    const [data, setData] = useState<BrandData | null>(null);
    const [chartReady, setChartReady] = useState(false);
    const [lineReady, setLineReady] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        async function getBrandCounts() {
            try {
                const response = await fetch("/api/getBrandCounts", {
                    cache: "no-store",
                });

                if (!response.ok) {
                    throw new Error("Failed to load brand counts");
                }

                setData(await response.json());
            } catch {
                setError("Unable to load brand counts. Please refresh.");
            }
        }

        getBrandCounts();
    }, []);

    useEffect(() => {
        if (!data || !chartReady) {
            return;
        }

        const canvas = document.getElementById("brandBarChart");

        if (!(canvas instanceof HTMLCanvasElement)) {
            return;
        }

        const chart = new window.Chart(canvas, {
            type: "bar",
            data: {
                labels: data.labels,
                datasets: [
                    {
                        label: "Laptops in stock",
                        data: data.counts,
                        backgroundColor: "#777777",
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1,
                        },
                    },
                },
            },
        });

        return () => {
            chart.destroy();
        };
    }, [data, chartReady]);

    useEffect(() => {
        if (!data || !lineReady) {
            return;
        }

        const container = document.getElementById("brandLineChart");

        if (!container) {
            return;
        }

        container.innerHTML = "";

        const chart = new window.Chartist.Line(
            "#brandLineChart",
            {
                labels: data.labels,
                series: [data.counts],
            },
            {
                low: 0,
                fullWidth: true,
                lineSmooth: false,
                chartPadding: {
                    top: 20,
                    right: 40,
                    bottom: 10,
                    left: 10,
                },
                axisY: {
                    onlyInteger: true,
                },
            }
        );

        return () => {
            chart.detach();
            container.innerHTML = "";
        };
    }, [data, lineReady]);

    return (
        <section className="page">
            <link
                rel="stylesheet"
                href="https://cdnjs.cloudflare.com/ajax/libs/chartist/0.11.4/chartist.min.css"
            />

            <Script
                src="https://cdn.jsdelivr.net/npm/chart.js@4.6.1/dist/chart.umd.min.js"
                onReady={() => setChartReady(true)}
                onError={() => setError("Unable to load Chart.js.")}
            />

            <Script
                src="https://cdnjs.cloudflare.com/ajax/libs/chartist/0.11.4/chartist.min.js"
                onReady={() => setLineReady(true)}
                onError={() => setError("Unable to load Chartist.")}
            />

            <p className="eyebrow">LAPTOP MANAGEMENT</p>

            <h1>Stock statistics</h1>

            <p className="description">
                Number of laptops recorded for each brand.
            </p>

            {error && <p role="alert">{error}</p>}

            {!data && !error && <p role="status">Loading statistics...</p>}

            {data && (
                <>
                    <div className="card chartCard">
                        <h2>Stock by brand — Chart.js bar chart</h2>

                        <div className="chartContainer">
                            <canvas
                                id="brandBarChart"
                                role="img"
                                aria-label="Bar chart showing laptop counts by brand"
                            />
                        </div>
                    </div>

                    <div className="card chartCard">
                        <h2>Stock by brand — Chartist line chart</h2>

                        <div
                            id="brandLineChart"
                            className="ct-chart chartContainer"
                            role="img"
                            aria-label="Line chart showing laptop counts by brand"
                        />
                    </div>

                    <div className="card chartCard">
                        <h2>Stock totals</h2>

                        {data.labels.map((brand, index) => (
                            <p key={brand}>
                                {brand}: {data.counts[index]}
                            </p>
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}