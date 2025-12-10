const express = require('express');
const cors = require('cors');
require('dotenv').config(); 
const fs = require('fs').promises; 
const path = require('path');     

const todoRouter = require('./routers/todo.routes.js');
const authRouter = require('./routers/auth.routes.js');
const authMiddleware = require('./middlewar/auth.middlewar.js');

const app = express();
app.use(cors());
app.use(express.json());
// ...
app.get('/', (req, res) => {
    res.send('Welcome to the API!');
});
// ...

const USERS_FILE_PATH = path.join(__dirname, 'users.json');

app.post('/api/users', async (req, res) => {
    const newUser = req.body;
    
    if (!newUser || Object.keys(newUser).length === 0) {
        return res.status(400).json({ message: 'Request body cannot be empty.' });
    }

    try {
        
        const rawData = await fs.readFile(USERS_FILE_PATH, 'utf-8');
        let users = [];

        
        try {
            users = JSON.parse(rawData);
        } catch (parseError) {
            console.warn('Could not parse users.json. Starting with empty array.');
        }

        
        const nextId = users.length > 0 ? users[users.length - 1].id + 1 : 1;
        newUser.id = nextId;
        users.push(newUser);

        
        const updatedJson = JSON.stringify(users, null, 2); 
        await fs.writeFile(USERS_FILE_PATH, updatedJson, 'utf-8');
        
        
        res.status(201).json({ 
            message: 'User created successfully', 
            user: newUser 
        });
        
    } catch (error) {
        console.error('File operation failed:', error);
        res.status(500).json({ message: 'Failed to save user data.' });
    }
});
app.use('/api/auth', authRouter);
app.use('/api/todos', authMiddleware, todoRouter);
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 4000; 
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});