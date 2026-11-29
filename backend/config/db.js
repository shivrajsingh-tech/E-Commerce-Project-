const mongoose = require("mongoose");

// On Windows, Node.js cannot resolve MongoDB SRV DNS records.
// We work around this by converting +srv to a direct connection URI.
// On Linux (Render/production), SRV works fine so we use it as-is.
const resolveUri = (uri) => {
  if (!uri || !uri.startsWith("mongodb+srv://")) return uri;

  // Only apply the Windows workaround on Windows
  if (process.platform !== "win32") return uri;

  const m = uri.match(/^mongodb\+srv:\/\/([^:]+):([^@]+)@([^/]+)\/([^?]*)(\?.*)?$/);
  if (!m) return uri;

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
    console.error("MongoDB Error: MONGO_URL is not set in environment");
    process.exit(1);
  }

  const uri = resolveUri(raw);
  const options = {
    serverSelectionTimeoutMS: 15000,
    socketTimeoutMS: 45000,
  };

  // Force IPv4 on Windows to avoid DNS resolution issues
  if (process.platform === "win32") {
    options.family = 4;
  }

  try {
    await mongoose.connect(uri, options);
    console.log("MongoDB Connected");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    console.log("Retrying in 5 seconds...");
    setTimeout(connectDB, 5000);
  }
};

module.exports = connectDB;
