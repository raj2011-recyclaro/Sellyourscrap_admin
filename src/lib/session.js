/**
 * Admin session is stored in sessionStorage (not localStorage).
 * sessionStorage is scoped to the tab and cleared when the tab/browser closes,
 * which is more appropriate for privileged admin access.
 */

const KEYS = {
  ACCESS_TOKEN: 'sysadmin_at',
  REFRESH_TOKEN: 'sysadmin_rt',
  USER: 'sysadmin_u',
};

export const saveSession = (accessToken, refreshToken, user) => {
  sessionStorage.setItem(KEYS.ACCESS_TOKEN, accessToken);
  if (refreshToken) sessionStorage.setItem(KEYS.REFRESH_TOKEN, refreshToken);
  sessionStorage.setItem(KEYS.USER, JSON.stringify(user));
};

export const loadSession = () => {
  const accessToken = sessionStorage.getItem(KEYS.ACCESS_TOKEN);
  if (!accessToken) return null;
  let user = null;
  try { user = JSON.parse(sessionStorage.getItem(KEYS.USER)); } catch { /* ignore */ }
  return {
    accessToken,
    refreshToken: sessionStorage.getItem(KEYS.REFRESH_TOKEN) || '',
    user,
  };
};

export const clearSession = () => {
  Object.values(KEYS).forEach((k) => sessionStorage.removeItem(k));
};

export const updateSessionUser = (user) => {
  sessionStorage.setItem(KEYS.USER, JSON.stringify(user));
};
