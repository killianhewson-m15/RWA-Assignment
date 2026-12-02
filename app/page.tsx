"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type HomepageText = {
    eyebrow: string;
    title: string;
    description: string;
    welcomeTitle: string;
    welcomeText: string;
};

export default function Home() {
    const [homepage, setHomepage] = useState<HomepageText | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function getHomepageText() {
            try {
                const response = await fetch("/api/getRedisData", {
                    cache: "no-store",
                });

                if (!response.ok) {
                    throw new Error("Failed to load homepage text");
                }

                const data: HomepageText = await response.json();
                setHomepage(data);
            } catch {
                setError("Unable to load the homepage. Please try refreshing.");
            } finally {
                setLoading(false);
            }
        }

        getHomepageText();
    }, []);

    return (
        <section className="page">
            {loading && <p role="status">Loading homepage...</p>}

            {error && <p role="alert">{error}</p>}

            {homepage && (
                <>
                    <p className="eyebrow">{homepage.eyebrow}</p>

                    <h1>{homepage.title}</h1>

                    <p className="description">{homepage.description}</p>

                    <div className="card">
                        <h2>{homepage.welcomeTitle}</h2>

                        <p>{homepage.welcomeText}</p>

                        <Image
                            src="https://res.cloudinary.com/i6tl2gbd/image/upload/v1796238728/laptop.webp"
                            width={600}
                            height={400}
                            sizes="(max-width: 600px) 100vw, 600px"
                            alt="Laptop"
                            className="homepageImage"
                        />
                    </div>
                </>
            )}
        </section>
    );
}