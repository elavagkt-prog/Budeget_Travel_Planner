
import multer from "multer";

const storage = multer.memoryStorage();

const allowedTypes = [
  "image/jpeg",
  "image/png",
  "image/webp"
];

const createUpload = (fieldName) => {
  const upload = multer({
    storage,
    limits: {
      fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, callback) => {
      if (!allowedTypes.includes(file.mimetype)) {
        return callback(
          new Error("Only JPG, PNG and WEBP images are allowed")
        );
      }

      callback(null, true);
    }
  });

  return (req, res, next) => {
    upload.single(fieldName)(req, res, (error) => {
      if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
          return res.status(413).json({
            success: false,
            message: "Image size must not exceed 5 MB"
          });
        }

        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      if (error) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      next();
    });
  };
};

export const taskAttachmentUpload = createUpload("attachment");

export const tripImageUpload = createUpload("image");
