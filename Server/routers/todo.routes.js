const express = require('express');
const router = express.Router();
const ctrl = require('../controller/todo.controller');

// Get all todos
router.get('/', ctrl.getAll);

// Create new todo
router.post('/', ctrl.create);

// Update a todo (replace)
router.put('/:id', ctrl.update);

// Toggle completed (patch)
router.patch('/:id/toggle', ctrl.toggle);

// Delete one
router.delete('/:id', ctrl.remove);

// Remove all checked (completed)
router.delete('/', ctrl.removeCompleted);

module.exports = router;