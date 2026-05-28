const express = require('express');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;
const SECRET_KEY = 'taskapp_secret_2026';

// Data files
const USERS_FILE = path.join(__dirname, 'users.json');
const TASKS_FILE = path.join(__dirname, 'tasks.json');

// Initialize data files if they don't exist
if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, '[]');
if (!fs.existsSync(TASKS_FILE)) fs.writeFileSync(TASKS_FILE, '[]');

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Helper functions
const getUsers = () => JSON.parse(fs.readFileSync(USERS_FILE));
const getTasks = () => JSON.parse(fs.readFileSync(TASKS_FILE));
const saveUsers = (data) => fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2));
const saveTasks = (data) => fs.writeFileSync(TASKS_FILE, JSON.stringify(data, null, 2));

// Verify token middleware
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ success: false, message: 'No token provided' });
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

// ===== AUTH ROUTES =====

// Register
app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ success: false, message: 'All fields required' });

  const users = getUsers();
  if (users.find(u => u.email === email))
    return res.status(400).json({ success: false, message: 'Email already exists' });

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = { id: Date.now(), name, email, password: hashedPassword };
  users.push(newUser);
  saveUsers(users);

  res.json({ success: true, message: 'Registered successfully!' });
});

// Login
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const users = getUsers();
  const user = users.find(u => u.email === email);

  if (!user || !(await bcrypt.compare(password, user.password)))
    return res.status(400).json({ success: false, message: 'Invalid email or password' });

  const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, SECRET_KEY, { expiresIn: '24h' });
  res.json({ success: true, token, user: { id: user.id, name: user.name, email: user.email } });
});

// ===== TASK ROUTES =====

// Get all tasks for logged in user
app.get('/api/tasks', verifyToken, (req, res) => {
  const tasks = getTasks().filter(t => t.userId === req.user.id);
  res.json({ success: true, tasks });
});

// Create task
app.post('/api/tasks', verifyToken, (req, res) => {
  const { title, description, priority, dueDate } = req.body;
  if (!title) return res.status(400).json({ success: false, message: 'Title is required' });

  const tasks = getTasks();
  const newTask = {
    id: Date.now(),
    userId: req.user.id,
    title,
    description: description || '',
    priority: priority || 'medium',
    dueDate: dueDate || '',
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  tasks.push(newTask);
  saveTasks(tasks);
  res.json({ success: true, task: newTask });
});

// Update task
app.put('/api/tasks/:id', verifyToken, (req, res) => {
  const tasks = getTasks();
  const index = tasks.findIndex(t => t.id == req.params.id && t.userId === req.user.id);
  if (index === -1) return res.status(404).json({ success: false, message: 'Task not found' });

  tasks[index] = { ...tasks[index], ...req.body };
  saveTasks(tasks);
  res.json({ success: true, task: tasks[index] });
});

// Delete task
app.delete('/api/tasks/:id', verifyToken, (req, res) => {
  let tasks = getTasks();
  const index = tasks.findIndex(t => t.id == req.params.id && t.userId === req.user.id);
  if (index === -1) return res.status(404).json({ success: false, message: 'Task not found' });

  tasks.splice(index, 1);
  saveTasks(tasks);
  res.json({ success: true, message: 'Task deleted' });
});

// Home route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});