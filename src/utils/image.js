/**
 * Shrinks a photo in the browser before it is uploaded.
 *
 * Hosted uploads are capped (Vercel rejects request bodies over 4.5 MB) and a
 * phone camera shot is routinely bigger than that, so the file is redrawn to a
 * sensible long edge first. Falls back to the original file when the browser
 * cannot decode it, and never enlarges anything.
 */

const MAX_EDGE = 1600;
const QUALITY = 0.85;

export const downscaleImage = async (file, { maxEdge = MAX_EDGE, quality = QUALITY } = {}) => {
  if (!file || !file.type?.startsWith('image/')) return file;

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file;
  }

  const longest = Math.max(bitmap.width, bitmap.height);
  if (longest <= maxEdge) {
    bitmap.close?.();
    return file;
  }

  const scale = maxEdge / longest;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
  if (!blob) return file;

  const name = (file.name || 'photo').replace(/\.[^.]+$/, '') + '.jpg';
  return new File([blob], name, { type: 'image/jpeg', lastModified: Date.now() });
};
