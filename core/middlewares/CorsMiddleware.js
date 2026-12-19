export function corsMiddleware(next) {
  return next ? next() : true;
}

export default corsMiddleware;
