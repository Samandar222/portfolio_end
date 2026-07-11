/** @type {import('next').NextConfig} */

// Uploaded project screenshots are served by the backend (see /backend
// app/main.py's /uploads mount), so next/image needs to be told that host
// is allowed to be optimized. We derive it from NEXT_PUBLIC_API_URL so this
// keeps working automatically whether you're on localhost or a real domain.
function backendRemotePattern() {
  try {
    const url = new URL(
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
    );
    return {
      protocol: url.protocol.replace(":", ""),
      hostname: url.hostname,
      port: url.port || "",
      pathname: "/uploads/**",
    };
  } catch {
    return null;
  }
}

const pattern = backendRemotePattern();

const nextConfig = {
  output: "standalone",
  images: {
    remotePatterns: pattern ? [pattern] : [],
  },
};

module.exports = nextConfig;
