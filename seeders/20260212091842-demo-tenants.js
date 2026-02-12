'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert('Tenants', [
      {
        name: 'Apple Inc',
        slug: 'company-a',
        db_name: 'tenant_apple',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Tenants', null, {});
  }
};
