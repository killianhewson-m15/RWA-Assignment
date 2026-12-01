"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SignInButton, SignUpButton } from "@clerk/nextjs";

type NavigationText = {
    home: string;
    products: string;
    signIn: string;
    signUp: string;
};

export default function Navigation() {
    const [labels, setLabels] = useState<NavigationText | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        async function getNavigation() {
            try {
                const response = await fetch("/api/getRedisData", {
                    cache: "no-store",
                });

                if (!response.ok) {
                    throw new Error("Failed to load navigation");
                }

                const data = await response.json();
                setLabels(data.navigation);
            } catch {
                setError("Unable to load navigation. Please refresh.");
            }
        }

        getNavigation();
    }, []);

    return (
        <nav className="bottomNav" aria-label="Main navigation">
            {error && <p role="alert">{error}</p>}

            {labels && (
                <>
                    <Link href="/">
                        <span aria-hidden="true">⌂</span>
                        {labels.home}
                    </Link>

                    <Link href="/products">
                        <span aria-hidden="true">▤</span>
                        {labels.products}
                    </Link>

                    <SignInButton>
                        <button type="button">{labels.signIn}</button>
                    </SignInButton>

                    <SignUpButton>
                        <button type="button">{labels.signUp}</button>
                    </SignUpButton>
                </>
            )}
        </nav>
    );
}