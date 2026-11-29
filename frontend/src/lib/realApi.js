// Real API client. Endpoint list = the contract to agree with the backend team.
// All routes are relative to VITE_API_URL (default /api). Auth uses "Authorization: Bearer <JWT>".
//
//  POST   /auth/signup                 {name,email,password,department,year}  -> {token,user}
//  POST   /auth/login                  {email,password}                       -> {token,user}
//  GET    /auth/me                                                            -> user
//  PUT    /users/me                    {name,department,year,bio}             -> user
//
//  GET    /resources?q=&category=                                             -> resource[]
//  GET    /resources/mine                                                     -> resource[]
//  GET    /resources/:id                                                      -> resource
//  POST   /resources                   multipart: title,description,category,condition,photo(file)
//  PUT    /resources/:id               multipart (same fields, photo optional)
//  DELETE /resources/:id
//
//  POST   /resources/:id/requests      {message}                              -> request
//  GET    /requests/sent                                                      -> request[]
//  GET    /requests/received                                                  -> request[]
//  PATCH  /requests/:id                {status: "accepted" | "declined"}      -> request
//
//  GET    /mentors?q=                                                         -> mentor[]
//  GET    /mentors/mine                                                       -> mentor[]
//  POST   /mentors                     {subject,bio,availability}             -> mentor
//  DELETE /mentors/:id
//  POST   /mentors/:id/requests        {message}                              -> mentorship request
//  GET    /mentorship-requests/sent                                           -> mentorship request[]
//  GET    /mentorship-requests/received                                       -> mentorship request[]
//  PATCH  /mentorship-requests/:id     {status: "accepted" | "declined"}
//
// Shapes are documented in README.md. If the backend returns {data: ...}, adjust `unwrap` below.

import { getToken } from "./token";

const BASE = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

const unwrap = (body) => (body && typeof body === "object" && "data" in body ? body.data : body);

async function http(path, { method = "GET", body, form } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: form ?? (body ? JSON.stringify(body) : undefined),
    });
  } catch {
    throw new Error("Can't reach the server. Check your connection and try again.");
  }

  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    /* non-JSON response */
  }
  if (!res.ok) {
    throw new Error(json?.message || json?.error || `Request failed (${res.status})`);
  }
  return unwrap(json);
}

const qs = (params) => {
  const p = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => v && p.set(k, v));
  const s = p.toString();
  return s ? `?${s}` : "";
};

const toForm = ({ photo, ...fields }) => {
  const f = new FormData();
  Object.entries(fields).forEach(([k, v]) => v != null && f.append(k, v));
  if (photo instanceof File) f.append("image", photo);
  return f;
};
const mapResource = (r) => ({
  ...r,
  photo_url: r.photo_signed_url || null,
  created_at: r.createdAt,
});
const mapRequest = (q) => ({
  ...q,
  resource: q.resource || { id: q.resource_id },
  requester: q.requester || { id: q.requester_id },
});
const mapMentor = (m) => ({
  ...m,
  subject: m.expertise,
  user: { ...(m.user || {}), id: m.user_id },
});
const mapMentorshipRequest = (q) => ({
  ...q,
  mentor: q.mentor || { id: q.mentor_id },
  requester: q.requester || { id: q.mentee_id },
});
export const realApi = {
  auth: {
    login: async (b) => {
      const data = await http("/auth/login", { method: "POST", body: b });
      return { token: data.session.accessToken, user: data.user };
    },
    signup: async (b) => {
      await http("/auth/signup", { method: "POST", body: b });
      return realApi.auth.login({ email: b.email, password: b.password });
    },
    me: async () => (await http("/auth/me")).user,
  },
  profile: {
    update: (b) => http("/users/me", { method: "PUT", body: b }),
  },
  resources: {
    list: async ({ q, category } = {}) => {
      const data = await http(`/resources${qs({ search: q, category })}`);
      return data.resources.map(mapResource);
    },
    mine: async () =>
      (await http("/users/me/resources")).resources.map(mapResource),
    get: async (id) => mapResource((await http(`/resources/${id}`)).resource),
    create: async (data) =>
      mapResource((await http("/resources", { method: "POST", form: toForm(data) })).resource),
    update: async (id, data) =>
      mapResource((await http(`/resources/${id}`, { method: "PUT", form: toForm(data) })).resource),
    remove: (id) => http(`/resources/${id}`, { method: "DELETE" }),
  },
 requests: {
    create: async (resourceId, message) =>
      mapRequest(await http("/requests", {
        method: "POST",
        body: { resource_id: resourceId, message: message || undefined },
      })),
    sent: async () => (await http("/requests")).map(mapRequest),
    received: async () => (await http("/requests/received")).map(mapRequest),
    respond: (id, status) =>
      http(`/requests/${id}/status`, { method: "PATCH", body: { status } }),
  },
  mentors: {
    list: async ({ q } = {}) => {
      const all = (await http("/mentors")).map(mapMentor);
      const t = (q || "").trim().toLowerCase();
      return t
        ? all.filter((m) => `${m.subject} ${m.user?.name || ""}`.toLowerCase().includes(t))
        : all;
    },
    mine: async () => {
      const me = await http("/auth/me");
      const all = (await http("/mentors")).map(mapMentor);
      return all.filter((m) => m.user_id === me.user.id);
    },
    offer: (b) =>
      http("/mentors", {
        method: "POST",
        body: { expertise: b.subject, bio: b.bio, availability: b.availability },
      }),
    remove: (id) => http(`/mentors/${id}`, { method: "DELETE" }),
  },
  mentorship: {
    request: async (mentorId, message) =>
      mapMentorshipRequest(
        await http("/mentorship-requests", {
          method: "POST",
          body: { mentor_id: mentorId, message },
        })
      ),
    sent: async () => (await http("/mentorship-requests")).map(mapMentorshipRequest),
    received: async () =>
      (await http("/mentorship-requests/received")).map(mapMentorshipRequest),
    respond: (id, status) =>
      http(`/mentorship-requests/${id}/status`, { method: "PATCH", body: { status } }),
  },
};
