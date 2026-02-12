const { Tenant } = require('../models');
const { execSync } = require('child_process');
const path = require('path');
require('dotenv').config();

async function seedTenants() {
  const tenants = await Tenant.findAll();

  for (const tenant of tenants) {
    console.log(`Seeding Tenant: ${tenant.slug} (${tenant.db_name})`);

    try {
      // We use the environment variable DB_NAME to tell config/config.js 
      // which database to connect to for this loop iteration
      // Only run seeders from the tenants directory to avoid running master DB seeders
      // Use absolute path for seeders-path to avoid path resolution issues
      // Using db:seed:all with seeders-path to run all seeders in tenants directory
      // (there's only one seeder there, so this is safe)
      const seedersPath = path.resolve(__dirname, '../seeders/tenants');
      execSync(`npx sequelize-cli db:seed:all --seeders-path "${seedersPath}"`, {
        stdio: 'inherit',
        env: { 
          ...process.env, 
          DB_NAME: tenant.db_name 
        }
      });
      console.log(`Seeded ${tenant.slug} successfully.`);
    } catch (error) {
      console.error(`Failed to seed ${tenant.slug}:`, error.message);
    }
  }
}

seedTenants();