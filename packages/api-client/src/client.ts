/**
 * Typed HTTP client with automatic access-token attachment and single-flight 401 refresh.
 */
import type { AuthTokens } from '@booking-platform/types';

export interface ApiClientConfig {
  baseUrl: string;
  getAccessToken?: () => Promise<string | null> | string | null;
  getRefreshToken?: () => Promise<string | null> | string | null;
  onTokensRefreshed?: (tokens: AuthTokens) => Promise<void> | void;
  onAuthFailure?: () => Promise<void> | void;
  refreshPath?: string;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly data?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class ApiClient {
  private refreshInFlight: Promise<AuthTokens | null> | null = null;

  constructor(private readonly config: ApiClientConfig) {}

  async get<T>(path: string, options?: { skipAuth?: boolean }): Promise<T> {
    return this.request<T>('GET', path, undefined, options);
  }

  async post<T>(path: string, body?: unknown, options?: { skipAuth?: boolean }): Promise<T> {
    return this.request<T>('POST', path, body, options);
  }

  async patch<T>(path: string, body?: unknown, options?: { skipAuth?: boolean }): Promise<T> {
    return this.request<T>('PATCH', path, body, options);
  }

  async delete<T>(path: string, options?: { skipAuth?: boolean }): Promise<T> {
    return this.request<T>('DELETE', path, undefined, options);
  }

  private async request<T>(
    method: string,
    path: string,
    body?: unknown,
    options?: { skipAuth?: boolean; isRetry?: boolean },
  ): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (!options?.skipAuth && this.config.getAccessToken) {
      const token = await this.config.getAccessToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10_000);

    let response: Response;
    try {
      response = await fetch(`${this.config.baseUrl}${path}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });
    } catch (err) {
      clearTimeout(timeoutId);
      const isTimeout = err instanceof Error && err.name === 'AbortError';
      throw new ApiError(
        0,
        isTimeout
          ? `Server request timed out (${this.config.baseUrl}). Check API & network.`
          : `Cannot reach server (${this.config.baseUrl}). Make sure API is running.`,
      );
    } finally {
      clearTimeout(timeoutId);
    }

    if (response.status === 401 && !options?.skipAuth && !options?.isRetry && this.config.getRefreshToken) {
      const refreshed = await this.refreshOnce();
      if (refreshed) {
        return this.request<T>(method, path, body, { ...options, isRetry: true });
      }
      if (this.config.onAuthFailure) {
        await this.config.onAuthFailure();
      }
    }

    const text = await response.text();
    const parsed = text ? (JSON.parse(text) as unknown) : undefined;

    if (!response.ok) {
      const message =
        typeof parsed === 'object' && parsed !== null && 'message' in parsed
          ? String((parsed as { message: unknown }).message)
          : `API error: ${response.status} ${response.statusText}`;
      throw new ApiError(response.status, message, parsed);
    }

    return parsed as T;
  }

  private async refreshOnce(): Promise<AuthTokens | null> {
    if (this.refreshInFlight) {
      return this.refreshInFlight;
    }

    this.refreshInFlight = (async () => {
      try {
        const refreshToken = await this.config.getRefreshToken?.();
        if (!refreshToken) {
          return null;
        }
        const refreshPath = this.config.refreshPath ?? '/api/v1/auth/refresh';
        const response = await fetch(`${this.config.baseUrl}${refreshPath}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        });

        if (!response.ok) {
          return null;
        }

        const data = (await response.json()) as { tokens?: AuthTokens } | AuthTokens;
        const tokens = 'tokens' in data && data.tokens ? data.tokens : (data as AuthTokens);
        await this.config.onTokensRefreshed?.(tokens);
        return tokens;
      } catch {
        return null;
      } finally {
        this.refreshInFlight = null;
      }
    })();

    return this.refreshInFlight;
  }
}
