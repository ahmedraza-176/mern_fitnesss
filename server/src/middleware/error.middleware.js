const errorMiddleware = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  console.error(err);

  return res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
};

module.exports = errorMiddleware;