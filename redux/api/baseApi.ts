import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// export const BASE_URL = "https://vyqen-backend.vercel.app/api/v1/";

// Local dev (`npm run dev`) -> local backend, build/production -> live backend
const LOCAL_BASE_URL = "http://localhost:5008/api/v1/";
const PRODUCTION_BASE_URL = "https://backend.vyqen.org/api/v1/";

export const BASE_URL =
  process.env.NODE_ENV === "development" ? LOCAL_BASE_URL : PRODUCTION_BASE_URL;

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    prepareHeaders: (headers) => {
      if (typeof window !== "undefined") {
        const token = localStorage.getItem("accessToken");
        if (token) headers.set("authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: [],
  endpoints: () => ({}),
});
