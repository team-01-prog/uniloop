// REQUIREMENT: Section C — Return a numbered 404 response for unknown API routes.
export default function notFound(req, res) {
  res.status(404).json({
    statusCode: 404,
    message: `404: Route not found: ${req.originalUrl}`
  });
}
