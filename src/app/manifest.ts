import type { MetadataRoute } from "next";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME,
    short_name: "Tiempo Calidad",
    description: APP_TAGLINE,
    start_url: "/",
    display: "standalone",
    background_color: "#f7fafc",
    theme_color: "#3b7dd8",
    lang: "es",
    orientation: "portrait",
    icons: [
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
