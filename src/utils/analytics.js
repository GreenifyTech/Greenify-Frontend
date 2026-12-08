/**
 * The four things the shop measures, sent once each from the place it happens.
 *
 * The session id is a random string kept in this browser: it is not a person and
 * it is not an account. Nothing here may break a page, so every call is fire and
 * forget and every failure is swallowed.
 */
import api from '../api/axios';

const SESSION_KEY = 'gfy_session';

export const sessionId = () => {
  try {
    let id = localStorage.getItem(SESSION_KEY);
    if (!id) {
      id = (globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`);
      localStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return 'session-unavailable';
  }
};

export const track = (eventType, { productId, categoryId, orderId } = {}) => {
  try {
    api
      .post('/events', {
        session_id: sessionId(),
        event_type: eventType,
        product_id: productId ?? null,
        category_id: categoryId ?? null,
        order_id: orderId ?? null,
      })
      .catch(() => {});
  } catch {
    /* measuring is never worth a broken page */
  }
};
