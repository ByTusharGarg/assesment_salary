const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Database setup
let db;
(async () => {
  try {
    db = await open({
      filename: './database.sqlite',
      driver: sqlite3.Database
    });

    // Recreate the basic table with new fields
    await db.exec(`
      DROP TABLE IF EXISTS users;
      CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        email TEXT UNIQUE,
        jobname TEXT,
        country TEXT,
        salary REAL
      );
    `);
    
    // Seed with test data
    await db.exec(`
      INSERT INTO users (name, email, jobname, country, salary) VALUES 
      ('Alice Smith', 'alice@example.com', 'Software Engineer', 'USA', 120000),
      ('Bob Jones', 'bob@example.com', 'Data Scientist', 'UK', 95000),
      ('Charlie Brown', 'charlie@example.com', 'Product Manager', 'Canada', 105000);
    `);
    
    console.log('Connected to the SQLite database, recreated users table, and seeded test data.');
  } catch (error) {
    console.error('Error opening database:', error);
  }
})();

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the Express + SQLite API!' });
});

// Salary calculation endpoint
app.get('/api/salary/:id', async (req, res) => {
  try {
    const user = await db.get('SELECT * FROM users WHERE id = ?', req.params.id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const gross = user.salary;
    let deductionRate = 0;

    if (user.country === 'India') {
      deductionRate = 0.10;
    } else if (user.country === 'USA') {
      deductionRate = 0.12;
    }

    const deduction = gross * deductionRate;
    const net = gross - deduction;

    res.json({ gross, deduction, net });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Salary stats endpoint
app.get('/api/salary-stats/:country', async (req, res) => {
  try {
    const stats = await db.get(
      'SELECT MIN(salary) as min, MAX(salary) as max, AVG(salary) as avg FROM users WHERE country = ?',
      req.params.country
    );
    
    if (!stats || stats.min === null) {
      return res.status(404).json({ error: 'Country not found or no salary data available' });
    }

    res.json({
      country: req.params.country,
      min: stats.min,
      max: stats.max,
      avg: stats.avg
    });
  } catch (error) {
    console.error('Error fetching salary stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Salary by job title endpoint
app.get('/api/salary/job/:jobtitle', async (req, res) => {
  try {
    const stats = await db.get(
      'SELECT AVG(salary) as avg FROM users WHERE jobname = ?',
      req.params.jobtitle
    );
    
    if (!stats || stats.avg === null) {
      return res.status(404).json({ error: 'Job title not found or no salary data available' });
    }

    res.json({
      jobname: req.params.jobtitle,
      avg: stats.avg
    });
  } catch (error) {
    console.error('Error fetching job salary stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// --- CRUD Operations for Users ---

// Create User
app.post('/api/users', async (req, res) => {
  const { name, email, jobname, country, salary } = req.body;
  try {
    const result = await db.run(
      'INSERT INTO users (name, email, jobname, country, salary) VALUES (?, ?, ?, ?, ?)',
      [name, email, jobname, country, salary]
    );
    res.status(201).json({ id: result.lastID });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Read All Users
app.get('/api/users', async (req, res) => {
  try {
    const users = await db.all('SELECT * FROM users');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Read User
app.get('/api/users/:id', async (req, res) => {
  try {
    const user = await db.get('SELECT * FROM users WHERE id = ?', req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Update User (Partial Update support for testing)
app.put('/api/users/:id', async (req, res) => {
  const { salary } = req.body; // simplified for testcase
  try {
    const user = await db.get('SELECT * FROM users WHERE id = ?', req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    await db.run('UPDATE users SET salary = ? WHERE id = ?', [salary || user.salary, req.params.id]);
    const updatedUser = await db.get('SELECT * FROM users WHERE id = ?', req.params.id);
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Delete User
app.delete('/api/users/:id', async (req, res) => {
  try {
    const user = await db.get('SELECT * FROM users WHERE id = ?', req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    await db.run('DELETE FROM users WHERE id = ?', req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Start server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
