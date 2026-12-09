/**
 * Send a photo to our own API and get back the hosted URL.
 *
 * The browser used to post straight to Cloudinary with a key baked into the
 * bundle; with no key in the build every upload died before it left the page.
 * The server holds the key, so the file goes there.
 */
import api from '../api/axios';

export const uploadImage = async (file) => {
  const body = new FormData();
  body.append('file', file);
  const response = await api.post('/uploads/image', body, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data.url;
};
