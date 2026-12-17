
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const app = require("./app");

dotenv.config();

const PORT = process.env.PORT || 5001;

if (!process.env.MONGO_URI) {
  console.error("Missing required MONGO_URI environment variable.");
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.error("Missing required JWT_SECRET environment variable.");
  process.exit(1);
}

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`CloudOps server running on port ${PORT}`);
  });
};

startServer();