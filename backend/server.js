// Load Express for creating the HTTP server and routing requests.
const express = require('express');
// Load CORS so browser clients can send requests to this API.
const cors = require('cors');
// Load environment variables from the backend .env file.
require('dotenv').config();

// Import the shared MySQL database connection.
const db = require('./config/db');

// Create the Express application instance.
const app = express();
// Use the configured port, or default to port 5000.
const port = process.env.PORT || 5000;

// Allow cross-origin requests from the frontend.
app.use(cors());
// Parse incoming JSON request bodies.
app.use(express.json());

// Convert any accepted status text into a database-safe status value.
const normalizeStatus = (status) => {
    // Trim whitespace, lowercase the value, and replace spaces or hyphens with underscores.
    const value = String(status || '').trim().toLowerCase().replace(/[\s-]+/g, '_');

    // Map every in-progress spelling to the database's in_progress value.
    if (value === 'in_progress' || value === 'in progress' || value === 'in-progress' || value === 'inprogress' ) {
        return 'in_progress';
    }
    // Preserve completed as a valid database status.
    if (value === 'completed') return 'completed';
    // Default all other values to pending.
    return 'pending';
};

// Convert a database status into the label shown in the frontend.
const toDisplayStatus = (status) => {
    // Normalize the database value before converting it.
    const normalized = normalizeStatus(status);
    // Return the user-friendly in-progress label.
    if (normalized === 'in_progress') return 'In Progress';
    // Return the user-friendly completed label.
    if (normalized === 'completed') return 'Completed';
    // Return the user-friendly pending label.
    return 'Pending';
};

// Ensure the tasks table status column supports all three application statuses.
db.query(
    "ALTER TABLE tasks MODIFY COLUMN status ENUM('pending','in_progress','completed') NOT NULL DEFAULT 'pending'",
    (error) => {
        // Log a setup error without preventing the API server from starting.
        if (error) console.error('Unable to update tasks status column:', error.message);
    }
);

// Handle requests to the API health-check root.
app.get('/', (req, res) => {
    // Return a JSON confirmation that the API is running.
    res.json({ message: 'Student Task Manager API is running' });
});

// Handle requests that list every task.
app.get('/api/tasks', (req, res) => {
    // Query tasks newest first, using id as a tie-breaker.
    db.query('SELECT * FROM tasks ORDER BY created_at DESC, id DESC', (error, tasks) => {
        // Send an internal-server-error response if the database query fails.
        if (error) return res.status(500).json({ error: 'Failed to fetch tasks' });
        // Convert each database status into a display label and return the task list.
        res.json(tasks.map((task) => ({
            // Preserve all existing task fields.
            ...task,
            // Replace the raw status with its user-facing label.
            status: toDisplayStatus(task.status),
        })));
    });
});

// Handle requests that create a new task.
app.post('/api/tasks', (req, res) => {
    // Read and trim the submitted title, or use an empty string if it is not text.
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';

    // Reject an empty title with a bad-request response.
    if (!title) {
        return res.status(400).json({ error: 'Task title is required' });
    }

    // Insert the title and normalized status as separate SQL parameters.
    db.query(
        'INSERT INTO tasks (title, status) VALUES (?, ?)',
        [title, normalizeStatus(req.body.status)],
        (error, result) => {
            // Return an error if the insert fails.
            if (error) return res.status(500).json({ error: 'Failed to add task' });
            // Load the newly inserted row so the complete task object can be returned.
            db.query('SELECT * FROM tasks WHERE id = ?', [result.insertId], (selectError, rows) => {
                // Report if the insert succeeded but the follow-up query failed.
                if (selectError) return res.status(500).json({ error: 'Task was added but could not be loaded' });
                // Return status 201 and the created task with a display status.
                res.status(201).json({
                    // Preserve the database fields.
                    ...rows[0],
                    // Format the status for the frontend.
                    status: toDisplayStatus(rows[0].status),
                });
            });
        }
    );
});

// Handle requests that change a task's status.
app.put('/api/tasks/:id/status', (req, res) => {
    // Convert the submitted status into its database-safe form.
    const normalizedStatus = normalizeStatus(req.body.status);
    // Validate the original submitted status against the allowed values.
    const isValidStatus = ['pending', 'in_progress', 'completed'].includes(
        String(req.body.status || '').trim().toLowerCase().replace(/[\s-]+/g, '_')
    );

    // Reject unsupported status values.
    if (!isValidStatus) {
        return res.status(400).json({ error: 'Invalid task status' });
    }

    // Update the matching task row using the URL id parameter.
    db.query('UPDATE tasks SET status = ? WHERE id = ?', [normalizedStatus, req.params.id], (error, result) => {
        // Return an error if the database update fails.
        if (error) return res.status(500).json({ error: 'Failed to update task status' });
        // Return 404 when no task has the requested id.
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Task not found' });
        // Return the updated id and display status.
        res.json({ id: Number(req.params.id), status: toDisplayStatus(normalizedStatus) });
    });
});

// Handle requests that delete a task.
app.delete('/api/tasks/:id', (req, res) => {
    // Delete the task whose id matches the URL parameter.
    db.query('DELETE FROM tasks WHERE id = ?', [req.params.id], (error, result) => {
        // Return an error if the database delete fails.
        if (error) return res.status(500).json({ error: 'Failed to delete task' });
        // Return 404 when no task matched the requested id.
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Task not found' });
        // Send an empty 204 response after successful deletion.
        res.status(204).send();
    });
});

// Catch requests that do not match any route defined above.
app.use((req, res) => {
    // Return a JSON 404 response for unknown routes.
    res.status(404).json({ error: 'Route not found' });
});

// Start the HTTP server and announce the active port.
app.listen(port, () => {
    // Print the local API address to the terminal.
    console.log(`Server running on http://localhost:${port}`);
});
