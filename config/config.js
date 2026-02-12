// config/config.js
require('dotenv').config();

// Get the current environment (development, test, or production)
const env = process.env.NODE_ENV || 'development';

// Validate environment
const validEnvs = ['development', 'test', 'production'];
if (!validEnvs.includes(env)) {
  throw new Error(`Invalid NODE_ENV: ${env}. Must be one of: ${validEnvs.join(', ')}`);
}

// Helper to get database name with override support (called at access time, not module load time)
const getDatabaseName = (defaultName) => {
  // Allow DB_NAME or DB_MASTER_NAME to override the database name
  return process.env.DB_NAME || process.env.DB_MASTER_NAME || defaultName;
};

// Base configuration for all environments (without database override)
const baseConfigs = {
  development: {
    username: process.env.DB_USER || process.env.DB_USER_DEV,
    password: process.env.DB_PASS || process.env.DB_PASS_DEV,
    database: process.env.DB_MASTER_NAME_DEV,
    host: process.env.DB_HOST || process.env.DB_HOST_DEV,
    dialect: process.env.DB_DIALECT || process.env.DB_DIALECT_DEV || 'mysql'
  },
  test: {
    username: process.env.DB_USER || process.env.DB_USER_TEST,
    password: process.env.DB_PASS || process.env.DB_PASS_TEST,
    database: process.env.DB_MASTER_NAME_TEST,
    host: process.env.DB_HOST || process.env.DB_HOST_TEST,
    dialect: process.env.DB_DIALECT || process.env.DB_DIALECT_TEST || 'mysql'
  },
  production: {
    username: process.env.DB_USER || process.env.DB_USER_PROD,
    password: process.env.DB_PASS || process.env.DB_PASS_PROD,
    database: process.env.DB_MASTER_NAME_PROD,
    host: process.env.DB_HOST || process.env.DB_HOST_PROD,
    dialect: process.env.DB_DIALECT || process.env.DB_DIALECT_PROD || 'mysql'
  }
};

// Create configs with dynamic database override
// This function is called each time the config is accessed to ensure DB_NAME override works
const createConfigs = () => {
  return {
    development: {
      ...baseConfigs.development,
      database: getDatabaseName(baseConfigs.development.database)
    },
    test: {
      ...baseConfigs.test,
      database: getDatabaseName(baseConfigs.test.database)
    },
    production: {
      ...baseConfigs.production,
      database: getDatabaseName(baseConfigs.production.database)
    }
  };
};

// Export all environments - use Proxy to make database override dynamic
const configs = new Proxy(createConfigs(), {
  get: (target, prop) => {
    // Recreate configs to get fresh database override
    const freshConfigs = createConfigs();
    if (prop in freshConfigs) {
      return freshConfigs[prop];
    }
    return target[prop];
  },
  ownKeys: () => {
    return ['development', 'test', 'production'];
  },
  has: (target, prop) => {
    return ['development', 'test', 'production'].includes(prop);
  }
});

module.exports = configs;

// Export the current environment config as default (with dynamic database)
Object.defineProperty(module.exports, 'current', {
  get: () => {
    return createConfigs()[env];
  },
  enumerable: true,
  configurable: true
});

// Export helper to get config for a specific environment
module.exports.getConfig = (environment) => {
  if (!validEnvs.includes(environment)) {
    throw new Error(`Invalid environment: ${environment}. Must be one of: ${validEnvs.join(', ')}`);
  }
  return configs[environment];
};

// Export current environment name
module.exports.env = env;