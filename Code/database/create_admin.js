const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');
const crypto = require('crypto');

async function createAdmin() {
  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST || 'localhost',
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'homecast'
  });

  try {
    // Generate a secure random password if not provided via environment variable
    const adminPassword = process.env.ADMIN_PASSWORD || crypto.randomBytes(16).toString('hex');

    // Use consistent bcrypt cost factor (10) matching other auth routes
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    console.log('Creating admin user...');
    console.log('Email: admin@homecast.com');
    console.log('Password:', adminPassword);
    console.log('IMPORTANT: Save this password securely and change it after first login!');

    // Insert admin
    await connection.query(
      `INSERT INTO admins (id, name, email, password)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
       name = ?, email = ?, password = ?`,
      [1, 'Admin', 'admin@homecast.com', hashedPassword, 'Admin', 'admin@homecast.com', hashedPassword]
    );

    console.log('✅ Admin user created successfully!');
    console.log('\nYou can now login with:');
    console.log('Email: admin@homecast.com');
    console.log('Password:', adminPassword);
  } catch (error) {
    console.error('Error creating admin:', error);
  } finally {
    await connection.end();
  }
}

createAdmin();
