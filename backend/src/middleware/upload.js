const multer = require("multer");
const path = require("path");
const { Readable } = require("stream");
const {
  getCloudinary,
  isCloudinaryConfigured,
} = require("../config/cloudinary");

const allowedTypes = /jpeg|jpg|png|webp|avif/;

const fileFilter = (req, file, cb) => {
  const extValid = allowedTypes.test(
    path.extname(file.originalname).toLowerCase(),
  );
  const mimeValid = allowedTypes.test(file.mimetype);
  if (extValid && mimeValid) {
    return cb(null, true);
  }
  cb(new Error("Only image files (jpg, jpeg, png, webp, avif) are allowed."));
};

// Use memoryStorage so the file buffer is available for Cloudinary upload
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB per file
});

/**
 * Upload a single file buffer to Cloudinary.
 * @param {Object} file - Multer file object with buffer, originalname, mimetype
 * @param {Object} [options] - Cloudinary upload options (folder, transformation, etc.)
 * @returns {Promise<string>} The secure URL of the uploaded image
 */
const uploadToCloudinary = async (file, options = {}) => {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
    );
  }

  const cloudinary = getCloudinary();

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder || "plated-house/products",
        resource_type: "image",
        transformation: [
          { quality: "auto", fetch_format: "auto" },
          ...(options.transformation || []),
        ],
        ...options,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      },
    );

    const bufferStream = Readable.from(file.buffer);
    bufferStream.pipe(uploadStream);
  });
};

module.exports = upload;
module.exports.uploadToCloudinary = uploadToCloudinary;
