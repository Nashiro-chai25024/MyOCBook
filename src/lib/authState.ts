/**
 * ログイン状態（Supabase Auth）をコンポーネント間で共有するための軽量ストア。
 */

export interface AuthState {
  userId: string | null;
  email: string | null;
  isConfigured: boolean;
  isLoading: boolean;
}

const AUTH_EVENT = "myocbook-auth-changed";

const INITIAL_AUTH_STATE: AuthState = {
  userId: null,
  email: null,
  isConfigured: false,
  isLoading: true,
};

let currentAuthState: AuthState = INITIAL_AUTH_STATE;

export function getAuthSnapshot(): AuthState {
  return currentAuthState;
}

export function getServerAuthSnapshot(): AuthState {
  return INITIAL_AUTH_STATE;
}

export function subscribeAuth(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(AUTH_EVENT, onStoreChange);
  return () => {
    window.removeEventListener(AUTH_EVENT, onStoreChange);
  };
}

export function setAuthState(next: AuthState): void {
  currentAuthState = next;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_EVENT));
  }
}
