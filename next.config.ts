import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Menus types renommés : l'ancienne adresse redirige vers la nouvelle.
  async redirects() {
    return [
      {
        // Portions adulte revues (repères PNNS) : ce menu tient désormais en 35 €.
        source: "/menu-semaine/30-euros-1-personne-vegetarien",
        destination: "/menu-semaine/35-euros-1-personne-vegetarien",
        permanent: true,
      },
      {
        // Titre aligné sur le vrai prix du menu (il coûtait bien moins que 50 €).
        source: "/menu-semaine/50-euros-2-personnes-vegetarien",
        destination: "/menu-semaine/40-euros-2-personnes-vegetarien",
        permanent: true,
      },
      {
        source: "/menu-semaine/50-euros-famille-4-personnes",
        destination: "/menu-semaine/30-euros-famille-4-personnes",
        permanent: true,
      },
    ];
  },
  // En-têtes de sécurité de base, appliqués à toutes les pages.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
