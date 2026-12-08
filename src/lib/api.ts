import type { Enquiry, GalleryImage, GalleryState } from "./types";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

let onUnauthorized: (() => void) | undefined;
/** Called when an admin request is rejected because the session expired. */
export const setUnauthorizedHandler = (fn: () => void) => { onUnauthorized = fn; };

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, { credentials: "same-origin", ...init });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
  }
  const data = await res.json().catch(() => null);
  if (res.status === 401 && path.startsWith("/api/admin/") && !path.startsWith("/api/admin/login") && !path.startsWith("/api/admin/session")) onUnauthorized?.();
  if (!res.ok) throw new ApiError(res.status, (data as { error?: string } | null)?.error ?? "Request failed.");
  if (data === null) throw new ApiError(res.status, "Unexpected response from the server.");
  return data as T;
}

const jsonInit = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const api = {
  /** Never throws: if the backend is unreachable the built-in gallery still renders. */
  gallery: (): Promise<GalleryState> =>
    request<GalleryState>("/api/gallery")
      .then((s) => ({ added: Array.isArray(s.added) ? s.added : [], hidden: Array.isArray(s.hidden) ? s.hidden : [], tags: s.tags && typeof s.tags === "object" ? s.tags : {} }))
      .catch(() => ({ added: [], hidden: [], tags: {} })),
  session: (): Promise<boolean> => request<{ admin: boolean }>("/api/admin/session").then((r) => r.admin).catch(() => false),
  login: (email: string, password: string) => request<{ ok: true }>("/api/admin/login", jsonInit("POST", { email, password })),
  logout: () => request<{ ok: true }>("/api/admin/logout", { method: "POST" }),
  upload: (file: Blob, tags: string[]) =>
    request<{ image: GalleryImage }>(`/api/admin/upload?tags=${encodeURIComponent(tags.join(","))}`, {
      method: "POST",
      headers: { "Content-Type": "application/octet-stream" },
      body: file,
    }),
  deleteImage: (id: string) => request<{ ok: true }>(`/api/admin/image?id=${encodeURIComponent(id)}`, { method: "DELETE" }),
  setTags: (id: string, tags: string[]) => request<{ ok: true }>("/api/admin/tags", jsonInit("POST", { id, tags })),
  restoreImages: () => request<{ ok: true }>("/api/admin/image", { method: "POST" }),
  enquiries: () => request<{ enquiries: Enquiry[] }>("/api/admin/enquiries").then((r) => r.enquiries),
  deleteEnquiry: (id: string) => request<{ ok: true }>(`/api/admin/enquiries?id=${encodeURIComponent(id)}`, { method: "DELETE" }),
  submitEnquiry: (data: { name: string; email: string; phone: string; occasion: string; message: string; company: string }) =>
    request<{ ok: true }>("/api/enquiry", jsonInit("POST", data)),
};
