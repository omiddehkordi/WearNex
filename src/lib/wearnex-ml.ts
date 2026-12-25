// Base URL of the wearnex-ml FastAPI service (see the wearnex-ml repo).
// Server-side only: the browser never talks to wearnex-ml directly.
export const WEARNEX_ML_URL = process.env.WEARNEX_ML_URL ?? "http://localhost:8000";
