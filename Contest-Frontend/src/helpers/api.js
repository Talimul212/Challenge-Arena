// "npm run dev" uses the backend on this computer; a build uses the online one.
export const vercel = import.meta.env.DEV
  ? "http://localhost:8000"
  : "https://university-instructor-backend.vercel.app";
