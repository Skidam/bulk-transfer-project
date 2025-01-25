require('dotenv').config(); 

module.exports = {
  development: {
    username: process.env.DB_USER || 'bulk_user',
    password: process.env.DB_PASSWORD || 'strong_password',
    database: process.env.DB_NAME || 'bulk_payments',
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: false, // Disable SQL query logging;
  },
  test: {
    username: process.env.DB_USER || 'bulk_user',
    password: process.env.DB_PASSWORD || 'strong_password',
    database: process.env.DB_NAME_TEST || 'bulk_payments_test',
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: false,
  },
  production: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME_PROD,
    host: process.env.DB_HOST,
    dialect: 'mysql',
    logging: false,
  },
};
