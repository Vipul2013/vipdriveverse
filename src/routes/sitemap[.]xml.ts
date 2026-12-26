import { createFileRoute } from "@tanstack/react-router";
import { getRouterInstance } from "@tanstack/react-start";
import { BRANDS_BY_COUNTRY } from "@/lib/brands-data";
import { isSitemapRouteIncluded, sitemapPathForLocation, sitemapStaticPaths, sitemapXML, uniqueVehicleSitemapIdentities, type SitemapEntry, type VehicleSitemapRecord } from "@/lib/sitemap";
import type { Database } from "@/integrations/supabase/types";

const BASE_URL = "https://vipdriveverse.lovable.app/";

export const Route = createFileRoute("/sitemap.xml")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async () => {
        const router = await getRouterInstance();
        const entries: SitemapEntry[] = sitemapStaticPaths(router).map((path) => ({ path }));
        const brandRoute = router.routesById["/brand/$name"];
        const brandNames = new Set(BRANDS_BY_COUNTRY.flatMap(({ brands }) => brands));

        if (brandRoute) {
          for (const name of brandNames) {
            const location = router.buildLocation({
              to: "/brand/$name",
              params: { name },
            });
            const path = sitemapPathForLocation(router, location, "/brand/$name");
            if (path !== undefined) entries.push({ path });
          }
        }

        const vehicleRouteId = "/car/$name";
        const vehicleRoute = router.routesById[vehicleRouteId];
        if (isSitemapRouteIncluded(vehicleRoute)) {
          const supabaseUrl = process.env["SUPABASE_URL"];
          const publishableKey = process.env["SUPABASE_PUBLISHABLE_KEY"];
          if (!supabaseUrl || !publishableKey) {
            throw new Error("The public database connection is not configured for the sitemap.");
          }

          const { createClient } = await import("@supabase/supabase-js");
          const supabase = createClient<Database>(supabaseUrl, publishableKey, {
            auth: { persistSession: false, autoRefreshToken: false },
            global: {
              fetch: (input, init) => {
                const headers = new Headers(
                  typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
                );
                if (init?.headers) {
                  new Headers(init.headers).forEach((value, key) => headers.set(key, value));
                }
                if (
                  publishableKey.startsWith("sb_") &&
                  headers.get("Authorization") === `Bearer ${publishableKey}`
                ) {
                  headers.delete("Authorization");
                }
                headers.set("apikey", publishableKey);
                return fetch(input, { ...init, headers });
              },
            },
          });

          const vehicleRecords: VehicleSitemapRecord[] = [];
          const pageSize = 1000;
          for (let offset = 0; ; ) {
            const { data, error } = await supabase
              .from("car_engine_options")
              .select("id, car_id, car_name")
              .order("id")
              .range(offset, offset + pageSize - 1);
            if (error) throw error;
            for (const row of data) {
              vehicleRecords.push({ carId: row.car_id, carName: row.car_name });
            }
            if (data.length < pageSize) break;
            offset += data.length;
          }

          for (const vehicle of uniqueVehicleSitemapIdentities(vehicleRecords)) {
            const location = router.buildLocation({
              to: "/car/$name",
              params: { name: vehicle.param },
              search: () => ({}),
              hash: "",
            });
            const path = sitemapPathForLocation(router, location, vehicleRouteId);
            if (path !== undefined) entries.push({ path });
          }
        }

        if (entries.length === 0) {
          return new Response("No public pages are included in this sitemap.", {
            status: 404,
            headers: { "Cache-Control": "no-store" },
          });
        }

        return new Response(sitemapXML(BASE_URL, entries), {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});