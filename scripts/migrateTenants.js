// scripts/migrateTenants.js
const { Tenant } = require('../models');
const { execSync } = require('child_process');
require('dotenv').config();

async function migrate() {
  const tenants = await Tenant.findAll();
  
  for (const tenant of tenants) {
    console.log(`Migrating Tenant: ${tenant.slug} (${tenant.db_name})`);
    
    try {
      // Pass the specific tenant DB name to the CLI environment
      execSync(`npx sequelize-cli db:migrate --migrations-path ./migrations/tenants`, { 
        stdio: 'inherit',
        env: { 
          ...process.env, 
          DB_MASTER_NAME: tenant.db_name // This overrides the name in config.js
        } 
      });
      console.log(`Migration completed for ${tenant.slug}\n`);
    } catch (err) {
      console.error(`Migration failed for ${tenant.slug}:`, err.message);
      console.error(`Continuing with next tenant...\n`);
    }
  }
  
  console.log('All tenant migrations completed!');
}

migrate().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
