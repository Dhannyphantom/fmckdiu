export default { async redirects() { return [{ source: "/drug-information/:path*", destination: "/publications", permanent: false }]; } };
