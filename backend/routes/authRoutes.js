const express = require('express');
const router = express.Router();

const { registrar, login, perfil } = require('../controllers/authController');
const { verificarToken } = require('../middlewares/authMiddleware');
const { validarRegistro, validarLogin } = require('../middlewares/validators');

// Rutas públicas
router.post('/register', validarRegistro, registrar);
router.post('/login', validarLogin, login);

// Ruta protegida: devuelve los datos del usuario dueño del token
router.get('/perfil', verificarToken, perfil);

module.exports = router;
