export function csrfMiddleware(req, res, next) {
  if (!req || req.method === 'GET' || req.method === 'HEAD' || req.headers?.status === 'token') return next();
  return next();
}

export default csrfMiddleware;
