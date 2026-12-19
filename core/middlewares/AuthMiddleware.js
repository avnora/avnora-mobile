export function authMiddleware(req, res, next) {
  if (req.user || req.token) return next();
  return { status: 401, error: 'Unauthenticated.' };
}

export default authMiddleware;
