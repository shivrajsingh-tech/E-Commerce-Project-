const mongoose = require("mongoose");
const toDirectUri = require("./mongoUri");

const connectDB = async () => {
  const raw = process.env.MONGO_URL;

  if (!raw) {
    console.error("MongoDB Error: MONGO_URL is not set in .env");
    process.exit(1);
  }

  try {
    await mongoose.connect(toDirectUri(raw), {
      family: 4,
      serverSelectionTimeoutMS: 15000,
      socketTimeoutMS: 45000,
    });
    console.log("MongoDB Connected");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    console.log("Retrying in 5 seconds...");
    setTimeout(connectDB, 5000);
  }
};

module.exports = connectDB;
