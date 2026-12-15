
// Load mysql2 for MySQL database access.
const mysql = require('mysql2');
// Load database credentials and settings from environment variables.
require('dotenv').config();

// Create a reusable MySQL connection using environment configuration.
const db = mysql.createConnection({
    // Read the database host from the environment.
    host: process.env.DB_HOST,
    // Read the database username from the environment.
    user: process.env.DB_USER,
    // Read the database password from the environment.
    password: process.env.DB_PASSWORD,
    // Read the database name from the environment.
    database: process.env.DB_NAME,
    // Read the MySQL port from the environment.
    port: process.env.DB_PORT
});

// Attempt to open the database connection.
db.connect((err) => {
    // Report and stop handling if connection setup fails.
    if (err) {
        // Print the database error message.
        console.log('Database connection failed:', err.message);
        return;
    }

    // Confirm that the database connection succeeded.
    console.log('MySQL connected successfully!');
});

// Export the connection for use by the API routes.
module.exports = db;
