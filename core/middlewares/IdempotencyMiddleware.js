export function idempotencyMiddleware(req, res, next) {
  return next ? next() : true;
}

export default idempotencyMiddleware;
