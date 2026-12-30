export const DEMO_ENABLED = process.env.NODE_ENV !== "production";
export const REAL_API_ENABLED =
  process.env.NEXT_PUBLIC_USE_REAL_API === "true" &&
  Boolean(process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_USE_REAL_API);
export const DEMO_STORAGE_KEY = "comex.frontend.demo.v1";
export const SESSION_STORAGE_KEY = "comex.frontend.profile.v1";
