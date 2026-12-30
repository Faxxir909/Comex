type ApiErrorBody = {
  error?: {
    code?: string;
    message?: string;
    fields?: Record<string, string>;
  };
};

export type RealProfile = {
  id: string;
  name: string;
  email: string;
  roles: string[];
  permissions?: string[];
  csrfToken?: string;
};

export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly fields?: Record<string, string>,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const base = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
  const response = await fetch(`${base}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "content-type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  if (!response.ok) {
    let body: ApiErrorBody = {};
    try {
      body = (await response.json()) as ApiErrorBody;
    } catch {
      body = {};
    }
    throw new ApiClientError(
      body.error?.message ?? "No pudimos completar la solicitud.",
      response.status,
      body.error?.fields,
    );
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const apiClient = {
  login(email: string, password: string) {
    return request<{ data: RealProfile }>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },
  register(input: {
    name: string;
    email: string;
    password: string;
    termsAccepted: boolean;
    privacyAccepted: boolean;
    marketing: boolean;
  }) {
    return request<{ data: RealProfile }>("/api/v1/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  me() {
    return request<{ data: RealProfile }>("/api/v1/auth/me");
  },
  logout(csrfToken: string) {
    return request<void>("/api/v1/auth/logout", {
      method: "POST",
      headers: { "x-csrf-token": csrfToken },
    });
  },
  forgotPassword(email: string) {
    return request<{ data: { message: string } }>("/api/v1/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },
  resetPassword(token: string, password: string) {
    return request<{ data: { message: string } }>("/api/v1/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, password }),
    });
  },
  courses(search = "", page = 1, pageSize = 12) {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (search) params.set("search", search);
    return request<{
      data: Array<{
        id: string;
        slug: string;
        title: string;
        summary: string;
        description: string;
        status: string;
        category: { title: string };
      }>;
      meta: { page: number; pageSize: number; total: number };
    }>(`/api/v1/courses?${params.toString()}`);
  },
};
