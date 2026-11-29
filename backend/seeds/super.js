const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const bcrypt = require("bcrypt");
const connectDB = require("../config/db");
const User = require("../model/userSchema");
const Role = require("../model/roleSchema");

const createSuperAdmin = async () => {
  try {
    await connectDB();

    const role = await Role.findOne({ name: "super_admin" });
    if (!role) {
      console.log("super_admin role not found — run roles.js first");
      process.exit(1);
    }

    const existing = await User.findOne({ email: "superadmin@gmail.com" });
    if (existing) {
      console.log("Super Admin already exists");
      process.exit(0);
    }

    const user = await User.create({
      role: role._id,
      firstName: "Super",
      lastName: "Admin",
      email: "skahakuni12@gmail.com@gmail.com",
      password: await bcrypt.hash("Shivadmin1@23", 10),
      isEmailVerified: true,
      status: "active",
    });

    console.log("Super Admin created!");
    console.log("Email   :", user.email);
    console.log("Password: Shivadmin1@23");
    process.exit(0);
  } catch (err) {
    console.error("Error:", err.message);
    process.exit(1);
  }
};

createSuperAdmin();
