const { Sequelize, DataTypes } = require('sequelize');
const UserModel = require('../models/user'); // Your standard Sequelize model
const TenantUserModel = require('../models/tenant/tenantUser'); // Tenant user model
const config = require('../config/config');

const tenantConnections = {};

const getTenantDb = async (tenant) => {
  const { slug, db_name } = tenant;

  // Return cached connection if available
  if (tenantConnections[slug]) return tenantConnections[slug];

  // Use the current environment configuration (development, test, or production)
  const dbConfig = config.current;

  // Create new connection for this specific MySQL database
  const sequelize = new Sequelize(db_name, dbConfig.username, dbConfig.password, {
    host: dbConfig.host,      
    dialect: dbConfig.dialect,
    pool: { max: 10, min: 0, idle: 10000 }
  });

  // Manually initialize models for this connection
  const db = {
    sequelize,
    User: UserModel(sequelize, DataTypes),
    TenantUser: TenantUserModel(sequelize, DataTypes),
    slug: tenant.slug, // Attach tenant slug for reference
    // add other models here...
  };

  tenantConnections[slug] = db;
  return db;
};

module.exports = { getTenantDb, getTenantConnection: getTenantDb };