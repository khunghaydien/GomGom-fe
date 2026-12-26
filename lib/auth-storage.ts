const TOKEN_KEY = "gomgom_access_token";
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function subscribeAccessToken(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === TOKEN_KEY || event.key === null) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getAccessToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function getServerAccessToken() {
  return null;
}

export function setAccessToken(token: string) {
  window.localStorage.setItem(TOKEN_KEY, token);
  emit();
}

export function clearAccessToken() {
  window.localStorage.removeItem(TOKEN_KEY);
  emit();
}
