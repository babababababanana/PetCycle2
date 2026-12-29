import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "PetCycle",
    short_name: "PetCycle",
    description:
      "Recycle bottles, care for your virtual pet, and support local shelters.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#143b2f",
    icons: [
      {
        src: "/images/petcycle-logo-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/images/petcycle-logo-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
