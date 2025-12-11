(function () {
  const STORAGE_KEY = 'smile_clinic_auth_v1';
  const API_URL = 'http://localhost:3000/api';

  const SmileAuth = {
    API_URL,
    storageKey: STORAGE_KEY,
    getState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (error) {
        console.error('Failed to parse auth data', error);
        return null;
      }
    },
    save(payload) {
      if (!payload) return;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      document.dispatchEvent(new CustomEvent('smile-auth-change', { detail: payload }));
      this.refreshNav();
    },
    clear() {
      localStorage.removeItem(STORAGE_KEY);
      document.dispatchEvent(new CustomEvent('smile-auth-change', { detail: null }));
      this.refreshNav();
    },
    isLoggedIn() {
      return !!this.getState();
    },
    getToken() {
      const state = this.getState();
      return state?.token || null;
    },
    getUser() {
      const state = this.getState();
      return state?.user || null;
    },
    refreshNav() {
      requestAnimationFrame(updateNavAuthState);
    },
  };

  // Navigation auth items removed - authentication handled on Book Now and Patient History pages
  function ensureNavElements() {
    return null;
  }

  function updateNavAuthState() {
    // Navigation auth items removed - authentication handled on Book Now and Patient History pages
  }

  document.addEventListener('DOMContentLoaded', updateNavAuthState);
  window.SmileAuth = SmileAuth;
})();
