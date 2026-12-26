// A disconnected public preview is never an authentication provider.
export function createReadOnlyPreviewAuth() {
  return Object.freeze({
    async getSession() { return { data: { session: null }, error: null }; },
    onAuthStateChange(callback) {
      let active = true;
      queueMicrotask(() => { if (active) callback('INITIAL_SESSION', null); });
      return { data: { subscription: { unsubscribe() { active = false; } } } };
    },
    async signInWithPassword() {
      return { data: { session: null, user: null }, error: new Error('Admin sign-in is unavailable in the read-only preview. Connect the real authentication service.') };
    },
    async signOut() { return { error: null }; },
  });
}
