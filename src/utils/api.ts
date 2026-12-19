const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

// CookieからCSRFトークンを取得する
function getCsrfToken(): string | null {
  const cookies = document.cookie.split(";");

  const csrfCookie = cookies.find((cookie) =>
    cookie.trim().startsWith("XSRF-TOKEN="),
  );

  if (!csrfCookie) {
    return null;
  }

  return decodeURIComponent(csrfCookie.trim().substring("XSRF-TOKEN=".length));
}

// CSRFトークンを取得する
async function refreshCsrfToken(): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/api/auth/csrf`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("CSRFトークンの取得に失敗しました");
  }

  const token = getCsrfToken();

  if (!token) {
    throw new Error("CSRFトークンがCookieに存在しません");
  }

  return token;
}

// 共通API通信処理
export async function apiFetch(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  const method = (options.method || "GET").toUpperCase();

  const headers = new Headers(options.headers);

  // 更新系リクエストの場合
  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    // 最新のCSRFトークンを取得
    const csrfToken = await refreshCsrfToken();

    // CSRFトークンをヘッダーに設定
    headers.set("X-XSRF-TOKEN", csrfToken);
  }

  return fetch(`${API_BASE_URL}${path}`, {
    ...options,
    method,
    headers,
    credentials: "include",
  });
}
