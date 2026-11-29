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

export {
  supabase, authenticate, OWNER_COLUMN, STATUS,
  sendSuccess, sendError, handleServerError,
  getUserId, isValidId, isNonEmptyString,
};
