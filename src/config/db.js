const sequelize = require('./sequelize');

const connectDB = async () => {
  try {
    // Synchronize all defined models to the DB.
    await sequelize.sync({ alter: true }); 
    console.log('📦 All models were synchronized successfully.');
  } catch (error) {
    console.error('❌ Database synchronization error:', error);
    process.exit(1);
  }
};

module.exports = connectDB;
