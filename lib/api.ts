// Thin client around the FastAPI backend in /backend.
// Used by:
//  - components/main/projects.tsx (public site, server-side fetch)
//  - app/admin/page.tsx (admin panel, client-side fetch with the API key)

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type Project = {
  id: number;
  title: string;
  description: string;
  image: string;
  link: string;
  github: string | null;
  order: number;
};

export type ProjectInput = {
  title: string;
  description: string;
  image: string;
  link: string;
  github?: string;
  order?: number;
};

export type ContactMessage = {
  id: number;
  name: string;
  email: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

// ---------------------------------------------------------------------------
// Public (no auth) — safe to call from server components
// ---------------------------------------------------------------------------

/**
 * Fetches projects from the backend. Revalidates every 60s so edits made in
 * the admin panel show up on the live site without a full redeploy.
 * Returns `null` on failure so callers can fall back to static data instead
 * of crashing the whole page if the backend is briefly unreachable.
 */
export async function fetchProjects(): Promise<Project[] | null> {
  try {
    const res = await fetch(`${API_URL}/api/projects`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    return (await res.json()) as Project[];
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Admin (requires X-API-Key) — called from the client-side admin panel
// ---------------------------------------------------------------------------

export class AdminApiError extends Error {}

async function adminRequest<T>(
  apiKey: string,
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": apiKey,
      ...options.headers,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new AdminApiError("API kalit noto'g'ri yoki muddati o'tgan.");
    }
    let detail = "So'rov bajarilmadi.";
    try {
      const body = await res.json();
      detail = body.detail ?? detail;
    } catch {
      // ignore — keep default detail
    }
    throw new AdminApiError(detail);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export async function verifyAdminKey(apiKey: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_URL}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ api_key: apiKey }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function uploadProjectImage(
  apiKey: string,
  file: File
): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_URL}/api/admin/upload-image`, {
    method: "POST",
    headers: { "X-API-Key": apiKey },
    body: formData,
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new AdminApiError("API kalit noto'g'ri yoki muddati o'tgan.");
    }
    let detail = "Rasm yuklanmadi.";
    try {
      const body = await res.json();
      detail = body.detail ?? detail;
    } catch {
      // ignore
    }
    throw new AdminApiError(detail);
  }

  const data = (await res.json()) as { path: string };
  // The backend returns a relative path (/uploads/xxx.png) — it's hosted by
  // the backend, not Next.js's public folder, so we need the full URL.
  return `${API_URL}${data.path}`;
}

export const adminApi = {
  listMessages: (apiKey: string) =>
    adminRequest<ContactMessage[]>(apiKey, "/api/contact/messages"),

  markMessageRead: (apiKey: string, id: number) =>
    adminRequest<ContactMessage>(apiKey, `/api/contact/messages/${id}/read`, {
      method: "PATCH",
    }),

  deleteMessage: (apiKey: string, id: number) =>
    adminRequest<void>(apiKey, `/api/contact/messages/${id}`, {
      method: "DELETE",
    }),

  listProjects: (apiKey: string) =>
    adminRequest<Project[]>(apiKey, "/api/projects"),

  createProject: (apiKey: string, data: ProjectInput) =>
    adminRequest<Project>(apiKey, "/api/projects", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateProject: (apiKey: string, id: number, data: Partial<ProjectInput>) =>
    adminRequest<Project>(apiKey, `/api/projects/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteProject: (apiKey: string, id: number) =>
    adminRequest<void>(apiKey, `/api/projects/${id}`, {
      method: "DELETE",
    }),
};
