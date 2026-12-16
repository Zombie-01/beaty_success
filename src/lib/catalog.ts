import { createServerFn } from "@tanstack/react-start";

import type { CatalogOverrides } from "@/content/types";

export const getCatalogOverrides = createServerFn({ method: "GET" }).handler(
  async (): Promise<CatalogOverrides> => {
    const { loadOverrides } = await import("./catalog.server");
    return loadOverrides();
  },
);
