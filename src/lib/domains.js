// Pure helpers for turning URLs / user input into domains and matching them.

// Whatever the user typed → a clean domain, or "" if it isn't one.
// "https://www.YouTube.com/watch?v=abc" → "youtube.com"
export function normalizeDomain(input) {
  let text = String(input).trim().toLowerCase();
  if (!text) return "";
  if (!text.includes("://")) text = "https://" + text;   // URL() needs a protocol
  try {
    let host = new URL(text).hostname;
    if (host.startsWith("www.")) host = host.slice(4);
    return host.includes(".") ? host : "";
  } catch {
    return "";
  }
}

// Does a hostname belong to a domain? "m.youtube.com" belongs to "youtube.com".
export function domainMatches(hostname, domain) {
  return hostname === domain || hostname.endsWith("." + domain);
}

// The listed site that covers this hostname, or undefined.
export function findSite(settings, hostname) {
  return settings.sites.find((site) => domainMatches(hostname, site.domain));
}

// Hostname of an http(s) URL, or null for anything else
// (chrome://, extension pages, file://, invalid strings...).
export function webHostname(urlString) {
  try {
    const url = new URL(urlString);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.hostname;
  } catch {
    return null;
  }
}
