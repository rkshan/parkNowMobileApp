const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'parknow',
  multipleStatements: true,
};

async function runSeeds() {
  let connection;
  try {
    console.log('🔄 Connecting to database...');
    connection = await mysql.createConnection(dbConfig);
    
    console.log('✅ Connected successfully');
    
    const seedPath = path.join(__dirname, '../database/seed.sql');
    const seeds = fs.readFileSync(seedPath, 'utf8');
    
    console.log('🔄 Running seed data...');
    await connection.query(seeds);
    
    console.log('✅ Seed data inserted successfully');
    console.log('📊 Database is ready with sample data');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

runSeeds();
