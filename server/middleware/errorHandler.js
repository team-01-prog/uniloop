// REQUIREMENT: Section C — One central middleware handles API errors.
// Every API error includes its numeric HTTP status and a readable message.
export default function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  let status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = error.message || "Server error.";

  if (error.name === "ValidationError") {
    status = 400;
    message = Object.values(error.errors).map(item => item.message).join(" ");
  } else if (error.name === "CastError") {
    status = 400;
    message = "Invalid record ID.";
  } else if (error.code === 11000) {
    status = 409;
    message = "This record already exists.";
  }

  res.status(status).json({
    statusCode: status,
    message: `${status}: ${message}`
  });
}
