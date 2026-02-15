const { Sequelize } = require('sequelize');
const config = require('config');

const sequelize = new Sequelize(config.get('DB_CONNECTION_STRING'), {
  logging: false
});

module.exports = sequelize;
