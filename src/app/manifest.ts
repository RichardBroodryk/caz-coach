import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CAZ-Coach — cricket sessions, sorted",
    short_name: "CAZ-Coach",
    description: "Build cricket training sessions in seconds and run them from your phone.",
    start_url: "/build/",
    display: "standalone",
    background_color: "#023a1f",
    theme_color: "#023a1f",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
