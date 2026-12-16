const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export class ApiConnectionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiConnectionError";
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  if (!API_BASE_URL) {
    throw new ApiConnectionError("API adresi henüz tanımlanmadı. .env dosyasını kontrol edin.");
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 12000);
  const externalSignal = options.signal;

  // İstek iptali ve 12 saniyelik zaman aşımı birlikte desteklenir.
  const abortFromExternal = () => controller.abort();
  externalSignal?.addEventListener("abort", abortFromExternal, { once: true });

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...((options.body !== undefined) ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });

    if (!response.ok) {
      const responseText = await response.text().catch(() => "");
      let message = responseText;
      try {
        const parsed = JSON.parse(responseText) as { detail?: string; message?: string };
        message = parsed.detail ?? parsed.message ?? responseText;
      } catch {
        // Sunucu düz metin hata döndürmüş olabilir.
      }
      throw new ApiError(message || `İstek başarısız oldu (HTTP ${response.status}).`, response.status);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) {
      throw new ApiError("Sunucudan beklenen JSON yanıtı alınamadı.", response.status);
    }

    return await response.json() as T;
  } catch (error) {
    if (error instanceof ApiError || error instanceof ApiConnectionError) throw error;

    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiConnectionError("Sunucu 12 saniye içinde yanıt vermedi. Daha sonra tekrar deneyin.");
    }

    if (error instanceof TypeError) {
      throw new ApiConnectionError("Sunucuya bağlanılamadı. Backend'in çalıştığını ve API adresini kontrol edin.");
    }

    throw new ApiConnectionError("İstek tamamlanamadı. Lütfen tekrar deneyin.");
  } finally {
    window.clearTimeout(timeoutId);
    externalSignal?.removeEventListener("abort", abortFromExternal);
  }
}

export function apiGet<T>(endpoint: string): Promise<T> {
  return request<T>(endpoint, { method: "GET" });
}

export function apiPost<T>(endpoint: string, data: unknown): Promise<T> {
  return request<T>(endpoint, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function apiPut<T>(endpoint: string, data: unknown): Promise<T> {
  return request<T>(endpoint, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function apiDelete<T>(endpoint: string): Promise<T> {
  return request<T>(endpoint, { method: "DELETE" });
}
