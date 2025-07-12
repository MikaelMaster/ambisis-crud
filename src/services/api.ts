import axios from "axios";

/**
 * Axios instance configured for API requests.
 *
 * @remarks
 * - The `baseURL` is set using the `NEXT_PUBLIC_BASE_URL` environment variable, targeting the `/api/` endpoint.
 * - Default headers include:
 *   - `"Content-Type": "application/json"` for JSON payloads.
 *   - `"Cache-Control": "no-cache, no-store, must-revalidate"` to prevent caching.
 *   - `"Pragma": "no-cache"` and `"Expires": "0"` for additional cache control.
 *
 * @example
 * ```typescript
 * const response = await api.get('/users');
 * ```
 */
export const api = axios.create({
    baseURL: `${process.env.NEXT_PUBLIC_BASE_URL}/api/`,
    headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache, no-store, must-revalidate",
        "Pragma": "no-cache",
        "Expires": "0"
    }
})