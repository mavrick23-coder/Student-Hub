import { QueryClient } from "@tanstack/react-query";
import { setBaseUrl } from "@workspace/api-client-react";

const baseUrl = import.meta.env.BASE_URL.replace(/\/$/, "");
setBaseUrl(baseUrl);
const apiBase = `${baseUrl}/api`;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 30_000,
    },
  },
});

export const API_BASE = apiBase;
