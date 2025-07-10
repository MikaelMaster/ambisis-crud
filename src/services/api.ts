import axios from "axios";

export const api = axios.create({
    baseURL: `${process.env.NEXT_PUBLIC_BASE_URL}/api/`,
    headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache, no-store, must-revalidate",
        "Pragma": "no-cache",
        "Expires": "0"
    }
})