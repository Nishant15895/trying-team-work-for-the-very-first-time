
// Load mysql2 for MySQL database access.
const mysql = require('mysql2');

// Load database credentials and settings from environment variables.
require('dotenv').config();

// Create a reusable MySQL connection using environment configuration.
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,

    // Allow RSA public key retrieval for MySQL authentication.
    allowPublicKeyRetrieval: true
}); 

// Attempt to open the database connection.
db.connect((err) => {
    if (err) {
        console.log('Database connection failed:', err.message);
        return;
    }

    console.log('MySQL connected successfully!');
});

// Export the connection for use by the API routes.
module.exports = db;
