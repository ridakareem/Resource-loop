import { supabaseAdmin } from '../config/supabase.js';
import { authenticateUser } from '../middlewares/authMiddleware.js';

const supabase = supabaseAdmin;
const authenticate = authenticateUser;

const OWNER_COLUMN = 'owner_id';
const STATUS = { PENDING: 'pending', ACCEPTED: 'accepted', DECLINED: 'declined' };

// ---- Consistent JSON response format ----
const sendSuccess = (res, statusCode, message, data = null) =>
  res.status(statusCode).json({ success: true, message, data });

const sendError = (res, statusCode, message, errors = null) =>
  res.status(statusCode).json({ success: false, message, ...(errors ? { errors } : {}) });

const handleServerError = (res, err, context) => {
  console.error(`[${context}]`, err);
  return sendError(res, 500, 'Internal server error');
};

// ---- Auth user id: ALWAYS from the verified token (set by auth middleware), never from request body ----
const getUserId = (req) => (req.user ? req.user.id || req.user.sub || req.user.userId : undefined);

// ---- Validators ----
const isValidId = (v) =>
  (typeof v === 'string' || typeof v === 'number') && /^[A-Za-z0-9_-]{1,64}$/.test(String(v).trim());

const isNonEmptyString = (v, max = 2000) =>
  typeof v === 'string' && v.trim().length > 0 && v.trim().length <= max;
const withRequestDetails = async (rows) => {
  if (!rows || rows.length === 0) return rows;

  const resourceIds = [...new Set(rows.map((r) => r.resource_id))];
  const { data: resources } = await supabase
    .from('resources')
    .select(`id, title, category, ${OWNER_COLUMN}`)
    .in('id', resourceIds);

  const userIds = [
    ...new Set([
      ...rows.map((r) => r.requester_id),
      ...(resources || []).map((r) => r[OWNER_COLUMN]),
    ]),
  ];
  const { data: users } = await supabase
    .from('users')
    .select('id, name, email')
    .in('id', userIds);

  const resById = Object.fromEntries((resources || []).map((r) => [r.id, r]));
  const userById = Object.fromEntries((users || []).map((u) => [u.id, u]));

  // Email is shared only once the request is accepted
  const person = (u, accepted) =>
    u ? { id: u.id, name: u.name, ...(accepted && { email: u.email }) } : null;

  return rows.map((row) => {
    const res = resById[row.resource_id];
    const accepted = row.status === STATUS.ACCEPTED;
    return {
      ...row,
      resource: res
        ? { id: res.id, title: res.title, category: res.category }
        : { id: row.resource_id },
      requester: person(userById[row.requester_id], accepted) || { id: row.requester_id },
      owner: res ? person(userById[res[OWNER_COLUMN]], accepted) : null,
    };
  });
};
const withMentorUsers = async (mentors) => {
  if (!mentors || mentors.length === 0) return mentors;
  const ids = [...new Set(mentors.map((m) => m.user_id))];
  const { data: users } = await supabase.from('users').select('id, name').in('id', ids);
  const byId = Object.fromEntries((users || []).map((u) => [u.id, u]));
  return mentors.map((m) => ({
    ...m,
    user: byId[m.user_id] ? { id: m.user_id, name: byId[m.user_id].name } : { id: m.user_id },
  }));
};

const withMentorshipDetails = async (rows) => {
  if (!rows || rows.length === 0) return rows;
  const mentorIds = [...new Set(rows.map((r) => r.mentor_id))];
  const { data: mentors } = await supabase
    .from('mentors').select('id, user_id, expertise').in('id', mentorIds);
  const userIds = [
    ...new Set([...rows.map((r) => r.mentee_id), ...(mentors || []).map((m) => m.user_id)]),
  ];
  const { data: users } = await supabase
    .from('users').select('id, name, email').in('id', userIds);

  const mentorById = Object.fromEntries((mentors || []).map((m) => [m.id, m]));
  const userById = Object.fromEntries((users || []).map((u) => [u.id, u]));
  const person = (u, accepted) =>
    u ? { id: u.id, name: u.name, ...(accepted && { email: u.email }) } : null;

  return rows.map((row) => {
    const m = mentorById[row.mentor_id];
    const accepted = row.status === STATUS.ACCEPTED;
    return {
      ...row,
      mentor: m
        ? { id: m.id, subject: m.expertise, user: person(userById[m.user_id], accepted) }
        : { id: row.mentor_id },
      requester: person(userById[row.mentee_id], accepted) || { id: row.mentee_id },
    };
  });
};
export {
  supabase, authenticate, OWNER_COLUMN, STATUS,
  sendSuccess, sendError, handleServerError,
  getUserId, isValidId, isNonEmptyString,withRequestDetails,withMentorUsers,withMentorshipDetails,
};
