import crypto from "crypto";
import mongoose from "mongoose";

export const generateRandomNumber = (length: number): string => {
  let result = "";
  for (let i = 0; i < length; i++) {
    result += crypto.randomInt(0, 10).toString();
  }
  return result;
};

export const escapeRegex = (str: string): string => {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

export const isValidObjectId = (id: string): boolean => {
  return Boolean(id && /^[0-9a-fA-F]{24}$/.test(id) && mongoose.Types.ObjectId.isValid(id));
};

export const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Thiếu biến môi trường JWT_SECRET!");
  }
  return secret;
};

export const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const
});

export const escapeHtml = (str: string): string => {
  return `${str || ""}`
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

const ALLOWED_TAGS = new Set([
  "p", "br", "b", "strong", "i", "em", "u", "s", "strike", "del", "ins",
  "sub", "sup", "span", "div", "h1", "h2", "h3", "h4", "h5", "h6",
  "ul", "ol", "li", "blockquote", "pre", "code", "hr", "a", "img",
  "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption",
  "colgroup", "col", "figure", "figcaption"
]);

const VOID_TAGS = new Set(["br", "hr", "img", "col"]);

const ALLOWED_ATTRS: Record<string, Set<string>> = {
  "*": new Set(["class", "title", "dir", "lang", "style"]),
  a: new Set(["href", "target", "rel"]),
  img: new Set(["src", "alt", "width", "height"]),
  td: new Set(["colspan", "rowspan", "width", "height", "align", "valign"]),
  th: new Set(["colspan", "rowspan", "width", "height", "align", "valign"]),
  col: new Set(["span", "width"]),
  colgroup: new Set(["span", "width"]),
  table: new Set(["border", "cellpadding", "cellspacing", "width"])
};

const SAFE_STYLE_PROPS = new Set([
  "color", "background-color", "text-align", "font-weight", "font-style",
  "text-decoration", "padding-left", "margin-left", "list-style-type",
  "width", "height", "border", "border-collapse"
]);

const decodeHtmlEntities = (val: string): string => {
  return val
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);?/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&colon;/gi, ":")
    .replace(/&tab;/gi, "\t")
    .replace(/&newline;/gi, "\n")
    .replace(/&amp;/gi, "&");
};

const isSafeUrl = (rawUrl: string, allowMailTel: boolean): boolean => {
  const normalized = rawUrl
    .replace(/[\u0000-\u001F\u007F\s]+/g, "")
    .toLowerCase();
  if (!normalized) return false;
  if (
    normalized.startsWith("http://") ||
    normalized.startsWith("https://") ||
    (normalized.startsWith("/") && !normalized.startsWith("//")) ||
    normalized.startsWith("#")
  ) {
    return true;
  }
  if (allowMailTel && (normalized.startsWith("mailto:") || normalized.startsWith("tel:"))) {
    return true;
  }
  return false;
};

const sanitizeStyle = (rawStyle: string): string => {
  if (/url\s*\(|expression\s*\(|javascript:|vbscript:|behavior|@import/i.test(rawStyle)) {
    return "";
  }
  const safeParts: string[] = [];
  for (const decl of rawStyle.split(";")) {
    const idx = decl.indexOf(":");
    if (idx === -1) continue;
    const prop = decl.slice(0, idx).trim().toLowerCase();
    const val = decl.slice(idx + 1).trim();
    if (SAFE_STYLE_PROPS.has(prop) && val && !/[<>]/.test(val)) {
      safeParts.push(`${prop}: ${val}`);
    }
  }
  return safeParts.join("; ");
};

export const sanitizeHtml = (html: string): string => {
  if (!html) return "";

  // Loại bỏ hoàn toàn nội dung trong các thẻ nguy hiểm (lặp cho tới khi hết thẻ lồng nhau)
  let cleaned = html;
  let prev = "";
  const dangerousBlock = /<\s*(script|style|iframe|object|embed|svg|math|form|textarea|title|noscript)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi;
  while (cleaned !== prev) {
    prev = cleaned;
    cleaned = cleaned.replace(dangerousBlock, "");
  }

  // Phân tích từng thẻ HTML, giữ nguyên text thuần ngoài thẻ
  return cleaned.replace(/<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9:-]*)([^>]*)>/g, (fullMatch, rawTag, rawAttrs = "") => {
    if (!rawTag) return "";
    const tag = rawTag.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return "";

    if (fullMatch.startsWith("</")) {
      return VOID_TAGS.has(tag) ? "" : `</${tag}>`;
    }

    const globalAllowed = ALLOWED_ATTRS["*"];
    const tagAllowed = ALLOWED_ATTRS[tag];
    const safeAttrs: string[] = [];

    const attrRegex = /([a-zA-Z][a-zA-Z0-9:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`\/]+)))?/g;
    let match: RegExpExecArray | null;
    while ((match = attrRegex.exec(rawAttrs)) !== null) {
      const attrName = match[1].toLowerCase();
      if (attrName.startsWith("on")) continue;
      if (!globalAllowed.has(attrName) && !(tagAllowed && tagAllowed.has(attrName))) continue;

      const rawAttrVal = match[2] ?? match[3] ?? match[4] ?? "";
      const attrVal = decodeHtmlEntities(rawAttrVal);
      if (attrName === "href") {
        if (!isSafeUrl(attrVal, true)) continue;
      } else if (attrName === "src") {
        if (!isSafeUrl(attrVal, false)) continue;
      } else if (attrName === "style") {
        const cleanStyle = sanitizeStyle(attrVal);
        if (!cleanStyle) continue;
        safeAttrs.push(`style="${escapeHtml(cleanStyle)}"`);
        continue;
      } else if (attrName === "target") {
        if (attrVal !== "_blank" && attrVal !== "_self") continue;
      }

      safeAttrs.push(`${attrName}="${escapeHtml(attrVal)}"`);
    }

    if (tag === "a" && safeAttrs.some((a) => a.startsWith('target="_blank"'))) {
      const withoutRel = safeAttrs.filter((a) => !a.startsWith("rel="));
      withoutRel.push('rel="noopener noreferrer"');
      return `<${tag} ${withoutRel.join(" ")}>`;
    }

    const attrStr = safeAttrs.length > 0 ? ` ${safeAttrs.join(" ")}` : "";
    return `<${tag}${attrStr}>`;
  });
};
