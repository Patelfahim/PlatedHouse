require("dotenv").config();
const connectDB = require("./src/config/db");
const { configureCloudinary } = require("./src/config/cloudinary");
const app = require("./src/app");

const PORT = process.env.PORT || 5000;

// Initialize services
configureCloudinary();

connectDB().then(() => {
  const server = app.listen(PORT, () => {
    console.log(
      `[Plated House API] Running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`,
    );
  });

  process.on("unhandledRejection", (err) => {
    console.error(`[Unhandled Rejection] ${err.message}`);
    server.close(() => process.exit(1));
  });
});
