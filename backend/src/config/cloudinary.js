const cloudinary = require("cloudinary").v2;

let isConfigured = false;

const configureCloudinary = () => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (cloudName && apiKey && apiSecret) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
    });
    isConfigured = true;
    console.log("[Cloudinary] Configured successfully.");
  } else {
    console.warn(
      "[Cloudinary] Missing environment variables (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET). Cloudinary uploads will be disabled.",
    );
  }
};

const isCloudinaryConfigured = () => isConfigured;

const getCloudinary = () => {
  if (!isConfigured) return null;
  return cloudinary;
};

module.exports = { configureCloudinary, isCloudinaryConfigured, getCloudinary };
