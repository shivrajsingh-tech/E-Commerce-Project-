const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const connectDB = require("../config/db");
const Role = require("../model/roleSchema");
const User = require("../model/userSchema");
const p = require("../constants/permission");

const roles = [
  {
    name: "super_admin",
    permissions: Object.values(p),
  },
  {
    name: "admin",
    permissions: [
      p.DASHBOARD_VIEW,
      p.USERS_VIEW, p.USERS_CREATE, p.USERS_UPDATE, p.USERS_STATUS_CHANGE,
      p.CUSTOMERS_VIEW, p.CUSTOMERS_CREATE, p.CUSTOMERS_UPDATE, p.CUSTOMERS_DELETE, p.CUSTOMERS_STATUS_CHANGE,
      p.PRODUCTS_VIEW, p.PRODUCTS_CREATE, p.PRODUCTS_UPDATE, p.PRODUCTS_DELETE,
      p.CATEGORIES_VIEW, p.CATEGORIES_CREATE, p.CATEGORIES_UPDATE, p.CATEGORIES_DELETE,
      p.SUBCATEGORIES_VIEW, p.SUBCATEGORIES_CREATE, p.SUBCATEGORIES_UPDATE, p.SUBCATEGORIES_DELETE,
      p.BRANDS_VIEW, p.BRANDS_CREATE, p.BRANDS_UPDATE, p.BRANDS_DELETE,
      p.VARIANTS_VIEW, p.VARIANTS_CREATE, p.VARIANTS_UPDATE, p.VARIANTS_DELETE,
      p.STORES_VIEW, p.STORES_CREATE, p.STORES_UPDATE,
      p.INVENTORY_VIEW, p.INVENTORY_CREATE, p.INVENTORY_UPDATE,
      p.ORDERS_VIEW, p.ORDERS_CREATE, p.ORDERS_UPDATE, p.ORDERS_DELETE, p.ORDERS_STATUS_CHANGE,
      p.DELIVERIES_VIEW, p.DELIVERIES_ASSIGN,
      p.BANNERS_VIEW, p.EMAIL_TEMPLATES_VIEW,
      p.SETTINGS_VIEW, p.SETTINGS_UPDATE,
    ],
  },
  {
    name: "store_manager",
    permissions: [
      p.DASHBOARD_VIEW,
      p.CUSTOMERS_VIEW,
      p.ORDERS_VIEW, p.ORDERS_UPDATE, p.ORDERS_STATUS_CHANGE,
      p.STORES_VIEW, p.STORES_UPDATE,
      p.INVENTORY_VIEW, p.INVENTORY_UPDATE,
      p.PRODUCTS_VIEW, p.CATEGORIES_VIEW, p.SUBCATEGORIES_VIEW, p.BRANDS_VIEW, p.VARIANTS_VIEW,
      p.DELIVERIES_VIEW, p.DELIVERIES_ASSIGN,
      p.SETTINGS_VIEW,
    ],
  },
  {
    name: "inventory_manager",
    permissions: [
      p.DASHBOARD_VIEW,
      p.INVENTORY_VIEW, p.INVENTORY_CREATE, p.INVENTORY_UPDATE,
      p.PRODUCTS_VIEW, p.CATEGORIES_VIEW, p.SUBCATEGORIES_VIEW, p.BRANDS_VIEW, p.VARIANTS_VIEW,
      p.STORES_VIEW,
      p.SETTINGS_VIEW,
    ],
  },
  {
    name: "delivery_manager",
    permissions: [
      p.DASHBOARD_VIEW,
      p.CUSTOMERS_VIEW,
      p.ORDERS_VIEW, p.ORDERS_STATUS_CHANGE,
      p.DELIVERIES_VIEW, p.DELIVERIES_ASSIGN, p.DELIVERIES_UPDATE,
      p.SETTINGS_VIEW,
    ],
  },
  {
    name: "delivery_partner",
    permissions: [
      p.DASHBOARD_VIEW,
      p.DELIVERIES_VIEW, p.DELIVERIES_UPDATE,
      p.ORDERS_VIEW, p.ORDERS_STATUS_CHANGE,
      p.SETTINGS_VIEW,
    ],
  },
  {
    name: "customer",
    permissions: [],
  },
];

const seedRoles = async () => {
  try {
    await connectDB();

    for (const item of roles) {
      const saved = await Role.findOneAndUpdate(
        { name: item.name },
        { name: item.name, permissions: item.permissions, status: "active" },
        { upsert: true, returnDocument: "after" }
      );
      const result = await User.updateMany(
        { role: saved._id },
        { $set: { permissions: item.permissions } }
      );
      console.log(`[${item.name}] seeded — ${result.modifiedCount} users updated`);
    }

    console.log("All roles seeded successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Error seeding roles:", err.message);
    process.exit(1);
  }
};

seedRoles();
