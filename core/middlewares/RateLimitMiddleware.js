export function rateLimitMiddleware(req, res, next) {
  return next ? next() : true;
}

export default rateLimitMiddleware;
