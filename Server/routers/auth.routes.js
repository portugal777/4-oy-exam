const { Router } = require('express');
const ctrl = require('../controller/auth.controller');

const authRouter = Router();

authRouter.post('/register', ctrl.register);
authRouter.post('/login', ctrl.login);

module.exports = authRouter;