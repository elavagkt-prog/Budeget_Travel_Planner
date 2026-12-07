
const errorHandler = (error, req, res, next) => {
  console.error("Backend Error:", error);

  let statusCode = error.statusCode || error.status || 500;
  let message = error.message || "Internal Server Error";

  // MongoDB duplicate email error
  if (error.code === 11000) {
    statusCode = 409;
    message = "Email already exists";
  }

  // Mongoose validation error
  if (error.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(error.errors)
      .map((item) => item.message)
      .join(", ");
  }

  // Invalid MongoDB ObjectId
  if (error.name === "CastError") {
    statusCode = 400;
    message = "Invalid ID format";
  }

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? "Internal Server Error. Please try again later."
        : message
  });
};

export default errorHandler;
