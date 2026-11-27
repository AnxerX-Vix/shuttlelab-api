// Normalisasi array multi-gambar dari field images atau image_url
export const parseImageList = (item, fallbackPath = '/images/placeholder-gear.svg') => {
  if (!item) return [fallbackPath];

  let list = [];
  if (Array.isArray(item.images)) {
    list = item.images.filter((url) => typeof url === 'string' && url.trim() !== '');
  } else if (typeof item.images === 'string' && item.images.trim() !== '') {
    try {
      const parsed = JSON.parse(item.images);
      if (Array.isArray(parsed)) {
        list = parsed.filter((url) => typeof url === 'string' && url.trim() !== '');
      }
    } catch {
      list = [];
    }
  }

  if (list.length === 0 && item.image_url && item.image_url.trim() !== '') {
    list = [item.image_url.trim()];
  }

  return list.length > 0 ? list : [fallbackPath];
};

// Konversi tautan YouTube biasa menjadi URL embed iframe
export const getYouTubeEmbedUrl = (url) => {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();

  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match && match[1]) {
      return `https://www.youtube.com/embed/${match[1]}`;
    }
  }

  return null;
};

// Ekstrak angka harga pertama dari string price_range untuk pengurutan numerik
export const parsePriceNumber = (priceRange) => {
  if (!priceRange || typeof priceRange !== 'string') return 0;
  const match = priceRange.match(/\d[\d.]*/);
  if (!match) return 0;
  const numeric = Number(match[0].replace(/\./g, ''));
  return Number.isNaN(numeric) ? 0 : numeric;
};
