const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./config/db');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const normalizeStatus = (status) => {
    const value = String(status || '').trim().toLowerCase().replace(/[\s-]+/g, '_');

    if (value === 'in_progress' || value === 'in progress' || value === 'in-progress') {
        return 'in_progress';
    }
    if (value === 'completed') return 'completed';
    return 'pending';
};

const toDisplayStatus = (status) => {
    const normalized = normalizeStatus(status);
    if (normalized === 'in_progress') return 'In Progress';
    if (normalized === 'completed') return 'Completed';
    return 'Pending';
};

db.query(
    "ALTER TABLE tasks MODIFY COLUMN status ENUM('pending','in_progress','completed') NOT NULL DEFAULT 'pending'",
    (error) => {
        if (error) console.error('Unable to update tasks status column:', error.message);
    }
);

app.get('/', (req, res) => {
    res.json({ message: 'Student Task Manager API is running' });
});

app.get('/api/tasks', (req, res) => {
    db.query('SELECT * FROM tasks ORDER BY created_at DESC, id DESC', (error, tasks) => {
        if (error) return res.status(500).json({ error: 'Failed to fetch tasks' });
        res.json(tasks.map((task) => ({
            ...task,
            status: toDisplayStatus(task.status),
        })));
    });
});

app.post('/api/tasks', (req, res) => {
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';

    if (!title) {
        return res.status(400).json({ error: 'Task title is required' });
    }

    db.query(
        'INSERT INTO tasks (title, status) VALUES (?, ?)',
        [title, normalizeStatus(req.body.status)],
        (error, result) => {
            if (error) return res.status(500).json({ error: 'Failed to add task' });
            db.query('SELECT * FROM tasks WHERE id = ?', [result.insertId], (selectError, rows) => {
                if (selectError) return res.status(500).json({ error: 'Task was added but could not be loaded' });
                res.status(201).json({
                    ...rows[0],
                    status: toDisplayStatus(rows[0].status),
                });
            });
        }
    );
});

app.put('/api/tasks/:id/status', (req, res) => {
    const normalizedStatus = normalizeStatus(req.body.status);
    const isValidStatus = ['pending', 'in_progress', 'completed'].includes(
        String(req.body.status || '').trim().toLowerCase().replace(/[\s-]+/g, '_')
    );

    if (!isValidStatus) {
        return res.status(400).json({ error: 'Invalid task status' });
    }

    db.query('UPDATE tasks SET status = ? WHERE id = ?', [normalizedStatus, req.params.id], (error, result) => {
        if (error) return res.status(500).json({ error: 'Failed to update task status' });
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Task not found' });
        res.json({ id: Number(req.params.id), status: toDisplayStatus(normalizedStatus) });
    });
});

app.delete('/api/tasks/:id', (req, res) => {
    db.query('DELETE FROM tasks WHERE id = ?', [req.params.id], (error, result) => {
        if (error) return res.status(500).json({ error: 'Failed to delete task' });
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Task not found' });
        res.status(204).send();
    });
});

app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
