// REQUIREMENT: Section C — Global middleware logs each request and its HTTP response status.
export default function logger(req, res, next) {
  const startedAt = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - startedAt;
    console.log(`${res.statusCode}: ${req.method} ${req.originalUrl} (${duration}ms)`);
  });

  next();
}
