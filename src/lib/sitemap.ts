import type { AnyRoute, AnyRouter, ParsedLocation } from "@tanstack/react-router";
import { carId } from "./car-id";

declare module "@tanstack/react-router" {
  interface StaticDataRouteOption {
    sitemap: boolean | "exclude-subtree";
  }
}

export const sitemapRouteInventoryVersion = 1;

type RouteMatch =
  | { routeParams: Record<string, unknown>; foundRoute?: AnyRoute; parseError?: unknown }
  | [AnyRoute[], Record<string, unknown>, AnyRoute | undefined];

export interface SitemapEntry {
  path: string;
}

export interface VehicleSitemapRecord {
  carId: string;
  carName: string;
}

export interface VehicleSitemapIdentity extends VehicleSitemapRecord {
  param: string;
}

export function vehicleSitemapParam(stableId: string, name: string): string | undefined {
  const normalizedId = stableId.trim();
  const normalizedName = name.trim();
  if (!normalizedName || carId(normalizedName) !== normalizedId) return undefined;

  const param = normalizedId.replace(/-/g, "").toUpperCase();
  return /^[A-Z0-9]+$/.test(param) ? param : undefined;
}

export function uniqueVehicleSitemapIdentities(
  records: readonly VehicleSitemapRecord[],
): VehicleSitemapIdentity[] {
  const byId = new Map<string, VehicleSitemapIdentity>();
  const ambiguousIds = new Set<string>();

  for (const record of records) {
    const stableId = record.carId.trim();
    const name = record.carName.trim();
    const param = vehicleSitemapParam(stableId, name);
    if (!param || ambiguousIds.has(stableId)) continue;

    const existing = byId.get(stableId);
    if (existing && existing.carName !== name) {
      ambiguousIds.add(stableId);
      continue;
    }
    if (!existing) byId.set(stableId, { carId: stableId, carName: name, param });
  }

  const idsByParam = new Map<string, Set<string>>();
  for (const identity of byId.values()) {
    if (ambiguousIds.has(identity.carId)) continue;
    const ids = idsByParam.get(identity.param) ?? new Set<string>();
    ids.add(identity.carId);
    idsByParam.set(identity.param, ids);
  }

  return [...byId.values()]
    .filter((identity) => !ambiguousIds.has(identity.carId) && idsByParam.get(identity.param)?.size === 1)
    .sort((a, b) => a.carId.localeCompare(b.carId));
}

export function isSitemapRouteIncluded(route: AnyRoute | undefined): boolean {
  if (!route || route.isRoot || route.options.staticData?.sitemap !== true) return false;
  for (let ancestor = route.parentRoute; ancestor; ancestor = ancestor.parentRoute) {
    if (ancestor.options.staticData?.sitemap === "exclude-subtree") return false;
  }
  return true;
}

export function sitemapStaticPaths(router: AnyRouter): string[] {
  const paths = new Set<string>();
  for (const route of Object.values(router.routesById) as AnyRoute[]) {
    if (!isSitemapRouteIncluded(route) || /[$*]/.test(route.fullPath)) continue;
    const location = router.buildLocation({ to: route.fullPath });
    const path = sitemapPathForLocation(router, location, route.id);
    if (path !== undefined) paths.add(path);
  }
  return [...paths].sort();
}

export function sitemapPathForLocation(
  router: AnyRouter,
  location: Pick<ParsedLocation, "pathname" | "publicHref">,
  routeId: string,
): string | undefined {
  if (!isSafeSitemapPath(location.pathname) || !isSafeSitemapPath(location.publicHref)) return undefined;

  const result = router.getMatchedRoutes(location.pathname) as RouteMatch;
  const [params, foundRoute] = Array.isArray(result)
    ? [result[1], result[2]]
    : [result.routeParams, result.parseError ? undefined : result.foundRoute];

  return params["**"] === undefined && foundRoute?.id === routeId && isSitemapRouteIncluded(foundRoute)
    ? location.publicHref
    : undefined;
}

function isSafeSitemapPath(pathname: string): boolean {
  if (!pathname.startsWith("/") || pathname.startsWith("//") || /[?#\\]/.test(pathname)) return false;
  try {
    return decodeURI(new URL(pathname, "https://sitemap.invalid").pathname) === decodeURI(pathname);
  } catch {
    return false;
  }
}

export function sitemapXML(baseURL: string, entries: SitemapEntry[]): string {
  const origin = new URL(baseURL);
  if (
    origin.protocol !== "https:" ||
    origin.username ||
    origin.password ||
    origin.pathname !== "/" ||
    origin.search ||
    origin.hash
  ) {
    throw new Error("The sitemap base URL must be the public HTTPS site origin");
  }

  const entities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&apos;",
  };
  const escape = (value: string) => value.replace(/[&<>"']/g, (character) => entities[character] ?? character);
  const seen = new Set<string>();
  const urls: string[] = [];

  for (const entry of entries) {
    if (!isSafeSitemapPath(entry.path)) throw new Error("Invalid sitemap path");
    const url = new URL(entry.path, origin);
    if (seen.has(url.href)) continue;
    seen.add(url.href);
    urls.push(`<url><loc>${escape(url.href)}</loc></url>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`;
}