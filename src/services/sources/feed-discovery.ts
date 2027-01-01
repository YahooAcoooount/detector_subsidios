import type { OpportunitySourceCandidate } from "./opportunity-discovery";
import {
  discoverySourceRegistry,
  type DiscoveryRegistryEntry,
} from "./discovery-source-registry";

const maxFeedBytes = 256 * 1024;
const maxFeedEntries = 100;

function decodeXml(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&apos;/g, "'");
}

function elementText(xml: string, name: string) {
  const match = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}\\s*>`, "i"));
  return match?.[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]+>/g, " ").trim() ?? "";
}

function atomEntryLink(xml: string) {
  for (const match of xml.matchAll(/<link\b([^>]*)\/?>/gi)) {
    const attributes = new Map<string, string>();
    for (const attribute of match[1].matchAll(/([a-z:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
      attributes.set(attribute[1].toLowerCase(), attribute[2] ?? attribute[3] ?? "");
    }
    const relation = attributes.get("rel");
    const href = attributes.get("href");
    if (href && (!relation || relation.toLowerCase() === "alternate")) return href;
  }
  return "";
}

function safeEntryUrl(value: string, sourceUrl: URL) {
  try {
    const url = new URL(decodeXml(value.trim()), sourceUrl);
    if (url.protocol !== "https:" || url.hostname !== sourceUrl.hostname || url.username || url.password) {
      return null;
    }
    url.hash = "";
    return url.href;
  } catch {
    return null;
  }
}

function publishedDate(value: string) {
  if (!value) return null;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString().slice(0, 10) : null;
}

export function parseRegisteredFeed(
  xml: string,
  source: DiscoveryRegistryEntry,
  retrievedAt = new Date().toISOString(),
): OpportunitySourceCandidate[] {
  if (!["rss", "atom", "sitemap"].includes(source.sourceKind)) {
    throw new Error("La fuente registrada no es un RSS, Atom o sitemap.");
  }
  const registered = discoverySourceRegistry.find((entry) => entry.id === source.id);
  if (
    !registered
    || registered.url !== source.url
    || registered.sourceKind !== source.sourceKind
    || !registered.enabled
    || registered.permissionStatus === "permission_required"
  ) {
    throw new Error("La fuente requiere autorización antes de procesar contenido automáticamente.");
  }
  return parseFeedEntries(xml, registered, retrievedAt);
}

export function parseFeedEntries(
  xml: string,
  source: DiscoveryRegistryEntry,
  retrievedAt: string,
): OpportunitySourceCandidate[] {
  if (!["rss", "atom", "sitemap"].includes(source.sourceKind)) {
    throw new Error("La fuente registrada no es un RSS, Atom o sitemap.");
  }
  if (Buffer.byteLength(xml, "utf8") > maxFeedBytes) {
    throw new Error("El feed supera el tamaño máximo permitido.");
  }
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) {
    throw new Error("El feed con declaraciones DTD o ENTITY no está permitido.");
  }
  const sourceUrl = new URL(source.url);
  const blocks = source.sourceKind === "sitemap"
    ? [...xml.matchAll(/<(url|sitemap)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi)].map((match) => match[2])
    : [...xml.matchAll(source.sourceKind === "atom"
      ? /<entry\b[^>]*>([\s\S]*?)<\/entry\s*>/gi
      : /<item\b[^>]*>([\s\S]*?)<\/item\s*>/gi)].map((match) => match[1]);

  return blocks.slice(0, maxFeedEntries).flatMap((block) => {
    const linkText = source.sourceKind === "sitemap"
      ? elementText(block, "loc")
      : elementText(block, "link")
        || (source.sourceKind === "atom" ? atomEntryLink(block) : "")
        || "";
    const url = safeEntryUrl(linkText, sourceUrl);
    if (!url) return [];
    const title = source.sourceKind === "sitemap"
      ? new URL(url).pathname.split("/").filter(Boolean).pop()?.replace(/[-_]/g, " ") ?? ""
      : elementText(block, "title");
    if (!title || title.length > 200) return [];
    const date = publishedDate(
      elementText(block, "pubDate")
      || elementText(block, "published")
      || elementText(block, "updated")
      || elementText(block, "lastmod"),
    );
    const evidenceText = [
      `Título: ${decodeXml(title).slice(0, 180)}`,
      date ? `Fecha editorial: ${date}` : null,
      `URL del enlace: ${url}`,
    ].filter((line): line is string => line !== null).join("\n");
    return [{
      id: source.id,
      name: decodeXml(title).slice(0, 200),
      attribution: source.institution,
      license: "No se presume licencia",
      url,
      evidenceText,
      retrievedAt,
      sourceKind: source.sourceKind,
      permissionStatus: source.permissionStatus,
      reviewStatus: "official-page-human-review-required",
    }];
  });
}
