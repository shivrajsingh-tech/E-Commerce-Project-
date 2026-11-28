const mongoose = require("mongoose");

// Node.js on Windows cannot resolve MongoDB +srv DNS (querySrv ECONNREFUSED).
// Convert mongodb+srv:// to a direct mongodb:// URI using the actual shard hosts.
const toDirectUri = (uri) => {
  if (!uri || !uri.startsWith("mongodb+srv://")) return uri;

  const m = uri.match(/^mongodb\+srv:\/\/([^:]+):([^@]+)@([^/]+)\/([^?]*)(\?.*)?$/);
  if (!m) throw new Error("Invalid MONGO_URL format");

  const [, user, pass, , db] = m;

  const hosts = [
    "ac-ch4d7cb-shard-00-00.kwchugo.mongodb.net:27017",
    "ac-ch4d7cb-shard-00-01.kwchugo.mongodb.net:27017",
    "ac-ch4d7cb-shard-00-02.kwchugo.mongodb.net:27017",
  ].join(",");

  return (
    `mongodb://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${hosts}/${db}` +
    `?ssl=true&replicaSet=atlas-b5i5tn-shard-0&authSource=admin&retryWrites=true&w=majority`
  );
};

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
