import { useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
const STATIC_BASE = (import.meta.env.VITE_STATIC_URL || API.replace(/\/api\/?$/, '')).replace(/\/$/, '');

// A product photo has two homes: the Cloudinary URL the API returns, and a copy
// committed to the backend at /static/products/<id>.webp. If Cloudinary is down
// the shopper never sees a broken image, only the same photo from the second
// copy. The id is enough to find it, so no extra field is stored.
export function staticProductUrl(productId) {
  if (productId === undefined || productId === null) return null;
  return `${STATIC_BASE}/static/products/${productId}.webp`;
}

export default function SafeImage({ src, fallbackSrc, alt = '', className = '', ...rest }) {
  const [current, setCurrent] = useState(src);

  useEffect(() => {
    setCurrent(src);
  }, [src]);

  const handleError = () => {
    if (fallbackSrc && current !== fallbackSrc) {
      setCurrent(fallbackSrc);
    }
  };

  if (!current) return null;
  return (
    <img
      src={current}
      alt={alt}
      className={className}
      onError={handleError}
      {...rest}
    />
  );
}
