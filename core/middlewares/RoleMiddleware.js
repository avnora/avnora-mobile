export function roleMiddleware(roles) {
  const allowed = Array.isArray(roles) ? roles : [roles];
  return (req, res, next) => {
    if (!req?.user || !allowed.includes(req.user.role)) return { status: 403, error: 'Forbidden.' };
    return next();
  };
}

export default roleMiddleware;
