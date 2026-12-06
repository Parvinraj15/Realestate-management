import api from './axiosInstance';
import fallbackCatalog from '../data/fallbackCatalog.json';

const ALL_FALLBACK_CATEGORIES = fallbackCatalog.categories || [];
const ALL_FALLBACK_PROPERTIES = fallbackCatalog.properties || [];

const isRemoteHost =
  typeof window !== 'undefined' &&
  !['localhost', '127.0.0.1'].includes(window.location.hostname) &&
  !window.location.hostname.startsWith('10.') &&
  !window.location.hostname.startsWith('192.168.');

function getReadTimeout(retryLive) {
  if (retryLive) return 45000;
  return isRemoteHost ? 5000 : 12000;
}

function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
  );
}

/**
 * Mirrors PropertyService.search filtering and sorting against the bundled portfolio dataset
 * when the live backend is sleeping or unreachable.
 */
export function filterAndSortFallback(params = {}) {
  const {
    location,
    type,
    categoryId,
    transaction,
    minPrice,
    maxPrice,
    bedrooms,
    sort = 'newest',
  } = params;

  const locTerm = location ? String(location).trim().toLowerCase() : '';
  const typeTerm = type ? String(type).trim().toUpperCase() : '';
  const txTerm = transaction ? String(transaction).trim().toUpperCase() : '';
  const minBed = bedrooms !== '' && bedrooms !== undefined ? Number(bedrooms) : 0;
  const minP = minPrice !== '' && minPrice !== undefined ? Number(minPrice) : null;
  const maxP = maxPrice !== '' && maxPrice !== undefined ? Number(maxPrice) : null;
  const catId = categoryId !== '' && categoryId !== undefined ? Number(categoryId) : null;

  const filtered = ALL_FALLBACK_PROPERTIES.filter((p) => {
    if (p.available === false) return false;
    if (locTerm) {
      const matchesLocation = [p.city, p.state, p.address, p.title, p.pinCode].some((field) =>
        String(field || '').toLowerCase().includes(locTerm)
      );
      if (!matchesLocation) return false;
    }
    if (typeTerm && String(p.propertyType || '').toUpperCase() !== typeTerm) return false;
    if (catId !== null && !Number.isNaN(catId) && Number(p.categoryId) !== catId) return false;
    if (txTerm && String(p.transactionType || '').toUpperCase() !== txTerm) return false;
    if (minBed > 0 && Number(p.bedrooms || 0) < minBed) return false;
    if (minP !== null && !Number.isNaN(minP) && Number(p.price) < minP) return false;
    if (maxP !== null && !Number.isNaN(maxP) && Number(p.price) > maxP) return false;
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (sort === 'priceAsc') return Number(a.price) - Number(b.price);
    if (sort === 'priceDesc') return Number(b.price) - Number(a.price);
    const timeDiff = new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    return timeDiff !== 0 ? timeDiff : Number(b.id) - Number(a.id);
  });
}

export async function fetchCategoriesCatalog({ retryLive = false } = {}) {
  try {
    const { data } = await api.get('/categories', { timeout: getReadTimeout(retryLive) });
    if (Array.isArray(data) && data.length > 0) {
      return { data, fromFallback: false };
    }
  } catch {
    // Fall back to bundled categories below
  }
  return { data: ALL_FALLBACK_CATEGORIES, fromFallback: true };
}

export async function fetchHomeCatalog({ retryLive = false } = {}) {
  const timeout = getReadTimeout(retryLive);
  try {
    const [featRes, recRes, catRes, allRes] = await Promise.all([
      api.get('/properties/featured', { timeout }),
      api.get('/properties/recent', { timeout }),
      api.get('/categories', { timeout }),
      api.get('/properties', { timeout }),
    ]);

    if (
      Array.isArray(featRes.data) &&
      Array.isArray(recRes.data) &&
      Array.isArray(catRes.data) &&
      Array.isArray(allRes.data) &&
      (catRes.data.length > 0 || allRes.data.length > 0)
    ) {
      return {
        featured: featRes.data,
        recent: recRes.data,
        categories: catRes.data,
        allProperties: allRes.data,
        fromFallback: false,
      };
    }
  } catch {
    // Fall back to bundled portfolio snapshot below
  }

  const newestAll = filterAndSortFallback({ sort: 'newest' });
  const featuredList = newestAll.filter((p) => p.featured).slice(0, 6);
  return {
    featured: featuredList.length > 0 ? featuredList : newestAll.slice(0, 6),
    recent: newestAll.slice(0, 6),
    categories: ALL_FALLBACK_CATEGORIES,
    allProperties: newestAll,
    fromFallback: true,
  };
}

export async function searchPropertiesCatalog(params = {}, { retryLive = false } = {}) {
  const cleaned = cleanParams(params);
  try {
    const { data } = await api.get('/properties/search', {
      params: cleaned,
      timeout: getReadTimeout(retryLive),
    });
    if (Array.isArray(data)) {
      return { data, fromFallback: false };
    }
  } catch {
    // Fall back to local search over bundled portfolio below
  }
  return {
    data: filterAndSortFallback(cleaned),
    fromFallback: true,
  };
}

export async function fetchPropertyByIdCatalog(id, { retryLive = false } = {}) {
  try {
    const { data } = await api.get(`/properties/${id}`, { timeout: getReadTimeout(retryLive) });
    if (data && typeof data === 'object' && data.id != null) {
      return { data, fromFallback: false };
    }
  } catch {
    // Fall back to bundled portfolio entry below
  }

  const fallbackItem = ALL_FALLBACK_PROPERTIES.find((p) => String(p.id) === String(id));
  if (fallbackItem) {
    return { data: fallbackItem, fromFallback: true };
  }
  throw new Error('Property not found');
}
