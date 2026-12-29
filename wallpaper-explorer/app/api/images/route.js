import { NextResponse } from "next/server";

const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const cache = new Map();
const inFlight = new Map();
let openverseCooldownUntil = 0;

function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function setCached(key, data) {
  if (cache.size > 100) {
    const oldestKey = cache.keys().next().value;
    cache.delete(oldestKey);
  }
  cache.set(key, { data, timestamp: Date.now() });
}

async function fetchFromOpenverse(query, page, pageSize) {
  const openverseUrl = new URL("https://api.openverse.org/v1/images/");
  openverseUrl.searchParams.set("q", query);
  openverseUrl.searchParams.set("page", String(page));
  openverseUrl.searchParams.set("page_size", String(Math.min(pageSize, 20)));
  openverseUrl.searchParams.set("mature", "false");

  const response = await fetch(openverseUrl.toString(), {
    headers: {
      Accept: "application/json",
      "User-Agent": "WALLORA-Wallpaper-Explorer/1.0",
    },
    signal: AbortSignal.timeout(8000),
    next: { revalidate: 900 },
  });

  if (!response.ok) {
    if (response.status === 429) {
      const retryAfterSec = Number(response.headers.get("retry-after") || "60");
      openverseCooldownUntil =
        Date.now() + Math.min(Math.max(retryAfterSec, 60), 3600) * 1000;
    }
    const err = new Error(`Openverse API returned status ${response.status}`);
    err.status = response.status;
    throw err;
  }

  const data = await response.json();
  const results = (data.results || [])
    .filter((item) => item.url)
    .map((item) => ({
      id: item.id,
      title: item.title || "Untitled Wallpaper",
      url: item.url,
      thumbnail: item.thumbnail || item.url,
      creator: item.creator || "Unknown Creator",
      creator_url: item.creator_url || null,
      source: item.source || "Openverse",
      license: item.license ? item.license.toUpperCase() : null,
      width: item.width || null,
      height: item.height || null,
      foreign_landing_url: item.foreign_landing_url || item.url,
    }));

  return {
    results,
    result_count: data.result_count || results.length,
    page: Number(page),
    page_count: data.page_count || 1,
    provider: "openverse",
  };
}

async function queryWikimedia(searchText, page, pageSize) {
  const offset = (page - 1) * pageSize;
  const wikiUrl = new URL("https://commons.wikimedia.org/w/api.php");
  wikiUrl.searchParams.set("action", "query");
  wikiUrl.searchParams.set("generator", "search");
  wikiUrl.searchParams.set("gsrsearch", searchText);
  wikiUrl.searchParams.set("gsrnamespace", "6");
  wikiUrl.searchParams.set("gsrlimit", String(Math.min(pageSize * 2, 40)));
  wikiUrl.searchParams.set("gsroffset", String(offset));
  wikiUrl.searchParams.set("prop", "imageinfo");
  wikiUrl.searchParams.set("iiprop", "url|size|mime|extmetadata");
  wikiUrl.searchParams.set("iiurlwidth", "800");
  wikiUrl.searchParams.set("format", "json");

  const response = await fetch(wikiUrl.toString(), {
    headers: {
      Accept: "application/json",
      "User-Agent": "WALLORA/1.0 (wallpaper-explorer)",
    },
    signal: AbortSignal.timeout(8000),
    next: { revalidate: 900 },
  });

  if (!response.ok) {
    const err = new Error(`Wikimedia API returned status ${response.status}`);
    err.status = response.status;
    throw err;
  }

  const data = await response.json();

  // Wikimedia returns HTTP 200 with data.error (e.g., cirrussearch-too-busy-error)
  if (data.error) {
    const err = new Error(data.error.info || data.error.code || "Wikimedia search error");
    err.status = 503;
    throw err;
  }

  const pages = Object.values(data?.query?.pages || {});

  const results = pages
    .map((p) => {
      const info = p.imageinfo?.[0];
      if (!info?.url) return null;

      const mime = (info.mime || "").toLowerCase();
      if (
        !mime.startsWith("image/") ||
        mime.includes("svg") ||
        mime.includes("tiff") ||
        mime.includes("djvu")
      ) {
        return null;
      }

      if (info.width && info.width < 300) return null;

      const meta = info.extmetadata || {};
      const rawTitle = (p.title || "Untitled Wallpaper")
        .replace(/^File:/i, "")
        .replace(/\.[a-z0-9]+$/i, "")
        .replace(/_/g, " ")
        .trim();
      const rawArtist = meta.Artist?.value
        ? meta.Artist.value.replace(/<[^>]*>/g, "").trim()
        : "Wikimedia Contributor";

      return {
        id: `wiki-${p.pageid}`,
        title: rawTitle || "Untitled Wallpaper",
        url: info.url,
        thumbnail: info.thumburl || info.url,
        creator: rawArtist.slice(0, 60) || "Wikimedia Contributor",
        creator_url: null,
        source: "Wikimedia",
        license: meta.LicenseShortName?.value || "CC",
        width: info.width || null,
        height: info.height || null,
        foreign_landing_url: info.descriptionurl || info.url,
      };
    })
    .filter(Boolean)
    .slice(0, pageSize);

  return {
    results,
    result_count: results.length,
    page: Number(page),
    page_count: results.length >= Math.min(pageSize, 20) ? page + 1 : page,
    provider: "wikimedia",
  };
}

async function fetchFromWikimedia(query, page, pageSize) {
  const primary = await queryWikimedia(query, page, pageSize);
  if (primary.results.length > 0) return primary;

  const words = query
    .split(/\s+/)
    .map((w) => w.trim())
    .filter(
      (w) =>
        w.length > 2 &&
        !["wallpaper", "aesthetic", "photography"].includes(w.toLowerCase())
    );

  if (words.length > 0 && words[0].toLowerCase() !== query.toLowerCase()) {
    return queryWikimedia(words[0], page, pageSize);
  }

  return primary;
}

async function fetchFromNasa(query, page, pageSize) {
  const nasaUrl = new URL("https://images-api.nasa.gov/search");
  nasaUrl.searchParams.set("q", query);
  nasaUrl.searchParams.set("media_type", "image");
  nasaUrl.searchParams.set("page", String(page));
  nasaUrl.searchParams.set("page_size", String(Math.min(pageSize, 20)));

  const response = await fetch(nasaUrl.toString(), {
    headers: {
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(8000),
    next: { revalidate: 900 },
  });

  if (!response.ok) {
    const err = new Error(`NASA API returned status ${response.status}`);
    err.status = response.status;
    throw err;
  }

  const data = await response.json();
  const items = data?.collection?.items || [];

  const results = items
    .map((item) => {
      const meta = item.data?.[0];
      const links = (item.links || []).filter(
        (l) => l.render === "image" && l.href && !l.href.toLowerCase().endsWith(".tif")
      );
      if (!meta || links.length === 0) return null;

      // Pick best display/download sizes
      const large = links.find((l) => l.href.includes("~large."));
      const medium = links.find((l) => l.href.includes("~medium."));
      const orig = links.find((l) => l.href.includes("~orig."));
      const preview = links.find((l) => l.rel === "preview" || l.href.includes("~thumb."));
      const small = links.find((l) => l.href.includes("~small."));

      const fullLink = large || orig || medium || small || links[0];
      const thumbLink = medium || preview || small || fullLink;

      return {
        id: `nasa-${meta.nasa_id}`,
        title: meta.title || "Untitled Wallpaper",
        url: fullLink.href,
        thumbnail: thumbLink.href,
        creator: meta.secondary_creator || meta.photographer || `NASA / ${meta.center || "Archive"}`,
        creator_url: null,
        source: "NASA",
        license: "Public Domain",
        width: fullLink.width || null,
        height: fullLink.height || null,
        foreign_landing_url: `https://images.nasa.gov/details/${encodeURIComponent(meta.nasa_id)}`,
      };
    })
    .filter(Boolean);

  const totalHits = data?.collection?.metadata?.total_hits || results.length;
  const pageCount = Math.max(1, Math.ceil(totalHits / Math.min(pageSize, 20)));

  return {
    results,
    result_count: totalHits,
    page: Number(page),
    page_count: pageCount,
    provider: "nasa",
  };
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() || "aesthetic wallpaper";
  const page = Math.max(1, Number(searchParams.get("page") || "1"));
  const pageSize = Math.min(
    20,
    Math.max(1, Number(searchParams.get("page_size") || "20"))
  );
  const cacheKey = `${query.toLowerCase()}::${page}::${pageSize}`;

  // 1. Serve from in-memory cache if fresh
  const cached = getCached(cacheKey);
  if (cached) {
    return NextResponse.json(cached);
  }

  // 2. Deduplicate concurrent requests
  if (inFlight.has(cacheKey)) {
    try {
      const data = await inFlight.get(cacheKey);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json(
        { error: error.message || "Failed to fetch wallpapers.", results: [] },
        { status: error.status || 500 }
      );
    }
  }

  const promise = (async () => {
    const errors = [];

    // Provider 1: Openverse (skip while cooling down from 429)
    if (Date.now() >= openverseCooldownUntil) {
      try {
        const data = await fetchFromOpenverse(query, page, pageSize);
        if (data.results.length > 0) {
          setCached(cacheKey, data);
          return data;
        }
      } catch (err) {
        errors.push(err);
      }
    }

    // Provider 2: Wikimedia Commons
    try {
      const wikiData = await fetchFromWikimedia(query, page, pageSize);
      if (wikiData.results.length > 0) {
        setCached(cacheKey, wikiData);
        return wikiData;
      }
    } catch (err) {
      errors.push(err);
    }

    // Provider 3: NASA Images API (fast, no key, reliable fallback)
    try {
      const nasaData = await fetchFromNasa(query, page, pageSize);
      if (nasaData.results.length > 0) {
        setCached(cacheKey, nasaData);
        return nasaData;
      }
    } catch (err) {
      errors.push(err);
    }

    // Retry NASA with first meaningful word if multi-word query had no hits
    const words = query
      .split(/\s+/)
      .map((w) => w.trim())
      .filter(
        (w) =>
          w.length > 2 &&
          !["wallpaper", "aesthetic", "photography"].includes(w.toLowerCase())
      );
    if (words.length > 0 && words[0].toLowerCase() !== query.toLowerCase()) {
      try {
        const broadNasa = await fetchFromNasa(words[0], page, pageSize);
        if (broadNasa.results.length > 0) {
          setCached(cacheKey, broadNasa);
          return broadNasa;
        }
      } catch (err) {
        errors.push(err);
      }
    }

    if (errors.length > 0 && Date.now() >= openverseCooldownUntil) {
      throw errors[0];
    }

    return {
      results: [],
      result_count: 0,
      page: Number(page),
      page_count: 1,
      provider: "none",
    };
  })();

  inFlight.set(cacheKey, promise);

  try {
    const data = await promise;
    return NextResponse.json(data);
  } catch (error) {
    const status = error.status || 500;
    const friendlyMessage =
      status === 429
        ? "Openverse is temporarily rate-limiting requests. Please wait a moment and try again."
        : error.message || "Failed to fetch wallpapers.";

    return NextResponse.json(
      { error: friendlyMessage, results: [] },
      { status }
    );
  } finally {
    inFlight.delete(cacheKey);
  }
}
