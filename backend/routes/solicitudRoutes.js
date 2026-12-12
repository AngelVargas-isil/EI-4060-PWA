const express = require('express');
const router = express.Router();

const {
    obtenerSolicitudes,
    obtenerSolicitudPorId,
    crearSolicitud,
    actualizarSolicitud,
    actualizarSolicitudParcial,
    eliminarSolicitud } = require('../controllers/solicitudController');

const {
    validarCrearSolicitud,
    validarActualizarSolicitud,
    validarActualizarSolicitudParcial
} = require('../middlewares/validators');

const { verificarToken, permitirRoles } = require('../middlewares/authMiddleware');

// Todas las rutas de solicitudes requieren un usuario autenticado
router.use(verificarToken);

// estudiante: solo sus solicitudes | admin: todas
router.get('/', obtenerSolicitudes);
router.get('/:id', obtenerSolicitudPorId);
router.post('/', validarCrearSolicitud, crearSolicitud);
router.put(
    '/:id',
    validarActualizarSolicitud,
    actualizarSolicitud
);
router.patch(
    '/:id',
    validarActualizarSolicitudParcial,
    actualizarSolicitudParcial
);

// Solo el administrador puede eliminar
router.delete('/:id', permitirRoles('admin'), eliminarSolicitud);

module.exports = router;
