import multer from "multer";

export function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON in the request body" });
  }
  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "File size must be 2 MB or smaller"
        : err.message || "File upload error";
    return res.status(400).json({ message });
  }
  const status = err.status || 500;
  console.error(err);
  res.status(status).json({
    message: status < 500 ? err.message : "Something went wrong on the server",
  });
}
