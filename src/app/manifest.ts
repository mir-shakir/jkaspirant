import type { MetadataRoute } from "next";

// Lets phones add JK Aspirant to the home screen (opens like an app).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "JK Aspirant",
    short_name: "JK Aspirant",
    description: "JKSSB exam updates, cut-offs and rank predictors for J&K aspirants.",
    start_url: "/?source=homescreen",
    scope: "/",
    display: "standalone",
    background_color: "#F8F5EF",
    theme_color: "#0F1E36",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/logo.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
