const fm = require('../fs/file-manager');
const { v4: uuidv4 } = require('uuid');

const DATA_PATH = './data/todos.json';

async function getAll(req, res, next) {
  try {
    const userId = req.user.id;
    const todos = await fm.readJSON(DATA_PATH);
    const userTodos = todos.filter(t => t.userId === userId);
    res.json(userTodos);
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const userId = req.user.id;
    const { text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ error: 'Text is required' });

    const todos = await fm.readJSON(DATA_PATH);
    const todo = {
      id: uuidv4(),
      userId: userId,
      text: text.trim(),
      completed: false,
      createdAt: new Date().toISOString()
    };
    todos.push(todo);
    await fm.writeJSON(DATA_PATH, todos);
    res.status(201).json(todo);
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const userId = req.user.id;
    const id = req.params.id;
    const { text, completed } = req.body;
    const todos = await fm.readJSON(DATA_PATH);
    const idx = todos.findIndex(t => t.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    if (todos[idx].userId !== userId) return res.status(403).json({ error: 'Not authorized' });
    todos[idx] = { ...todos[idx], text: text !== undefined ? text : todos[idx].text, completed: completed !== undefined ? !!completed : todos[idx].completed };
    await fm.writeJSON(DATA_PATH, todos);
    res.json(todos[idx]);
  } catch (err) { next(err); }
}

async function toggle(req, res, next) {
  try {
    const userId = req.user.id;
    const id = req.params.id;
    const todos = await fm.readJSON(DATA_PATH);
    const idx = todos.findIndex(t => t.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    if (todos[idx].userId !== userId) return res.status(403).json({ error: 'Not authorized' });
    todos[idx].completed = !todos[idx].completed;
    await fm.writeJSON(DATA_PATH, todos);
    res.json(todos[idx]);
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const userId = req.user.id;
    const id = req.params.id;
    const todos = await fm.readJSON(DATA_PATH);
    const todo = todos.find(t => t.id === id);
    if (!todo) return res.status(404).json({ error: 'Not found' });
    if (todo.userId !== userId) return res.status(403).json({ error: 'Not authorized' });
    const filtered = todos.filter(t => t.id !== id);
    await fm.writeJSON(DATA_PATH, filtered);
    res.status(204).end();
  } catch (err) { next(err); }
}

async function removeCompleted(req, res, next) {
  try {
    const userId = req.user.id;
    const todos = await fm.readJSON(DATA_PATH);
    const filtered = todos.filter(t => !(t.userId === userId && t.completed));
    await fm.writeJSON(DATA_PATH, filtered);
    res.status(204).end();
  } catch (err) { next(err); }
}

module.exports = { getAll, create, update, toggle, remove, removeCompleted };