import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  async redirects() {
    return [
      {
        source: "/project-employee-assignments",
        destination: "/projects",
        permanent: false,
      },
      {
        source: "/project-department-assignments",
        destination: "/projects",
        permanent: false,
      },
      { source: "/documents", destination: "/projects", permanent: false },
      { source: "/storage", destination: "/projects", permanent: false },
      { source: "/dashboard", destination: "/projects", permanent: false },
      { source: "/profile", destination: "/projects", permanent: false },
      { source: "/users", destination: "/projects", permanent: false },
      { source: "/users/:path*", destination: "/projects", permanent: false },
      { source: "/employees", destination: "/projects", permanent: false },
      { source: "/employees/:path*", destination: "/projects", permanent: false },
      { source: "/departments", destination: "/projects", permanent: false },
      {
        source: "/departments/:path*",
        destination: "/projects",
        permanent: false,
      },
      { source: "/positions", destination: "/projects", permanent: false },
      { source: "/positions/:path*", destination: "/projects", permanent: false },
      {
        source: "/employee-assignments",
        destination: "/projects",
        permanent: false,
      },
      { source: "/login", destination: "/signin", permanent: false },
      { source: "/register", destination: "/signup", permanent: false },
    ];
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
