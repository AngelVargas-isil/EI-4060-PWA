
const { body, validationResult } = require('express-validator');
const sanitizeHtml = require('sanitize-html');

// Convierte los campos de texto en texto plano.
const limpiarTexto = (valor) => {
    return sanitizeHtml(valor, {
        allowedTags: [],
        allowedAttributes: {},
        disallowedTagsMode: 'discard'
    }).trim();
};

// Comprueba si existen errores de validación.
const validarResultado = (req, res, next) => {
    const resultado = validationResult(req);

    if (!resultado.isEmpty()) {
        return res.status(400).json({
            mensaje: 'Datos inválidos',
            errores: resultado.array().map(error => ({
                campo: error.path,
                mensaje: error.msg
            }))
        });
    }

    next();
};

// Validación y sanitización de campos de texto.
const campoTexto = (campo, maximo, opcional = false) => {
    const regla = body(campo);

    if (opcional) {
        regla.optional();
    }

    return regla
        .isString()
        .withMessage(`${campo} debe ser texto`)
        .bail()
        .trim()
        .customSanitizer(limpiarTexto)
        .isLength({ min: 1, max: maximo })
        .withMessage(`${campo} debe tener entre 1 y ${maximo} caracteres`);
};

// Validación del correo electrónico.
const campoEmail = () => {
    return body('email')
        .isString()
        .withMessage('El correo debe ser texto')
        .bail()
        .trim()
        .isEmail()
        .withMessage('El correo no tiene un formato válido')
        .bail()
        .isLength({ max: 254 })
        .withMessage('El correo es demasiado largo')
        .customSanitizer(valor => valor.toLowerCase());
};

// Validación de contraseña.
const campoPassword = (minimo = 1) => {
    return body('password')
        .isString()
        .withMessage('La contraseña debe ser texto')
        .bail()
        .isLength({ min: minimo })
        .withMessage(`La contraseña debe tener al menos ${minimo} caracteres`)
        .bail()
        .custom(valor => Buffer.byteLength(valor, 'utf8') <= 72)
        .withMessage('La contraseña no puede superar 72 bytes');
};

// Estados permitidos por el modelo de solicitudes.
const estadosPermitidos = [
    'Pendiente',
    'En revisión',
    'Aprobada',
    'Rechazada'
];

// Validar registro.
const validarRegistro = [
    campoTexto('nombre', 100),
    campoEmail(),
    campoPassword(6),
    validarResultado
];

// Validar inicio de sesión.
const validarLogin = [
    campoEmail(),
    campoPassword(1),
    validarResultado
];

// Validar creación de solicitud.
const validarCrearSolicitud = [
    campoTexto('curso', 120),
    campoTexto('descripcion', 2000),
    validarResultado
];

// Validar actualización completa.
const validarActualizarSolicitud = [
    campoTexto('curso', 120),
    campoTexto('descripcion', 2000),
    body('estado')
        .optional()
        .isIn(estadosPermitidos)
        .withMessage('Estado de solicitud no válido'),
    validarResultado
];

// Validar actualización parcial.
const validarActualizarSolicitudParcial = [
    campoTexto('curso', 120, true),
    campoTexto('descripcion', 2000, true),
    body('estado')
        .optional()
        .isIn(estadosPermitidos)
        .withMessage('Estado de solicitud no válido'),
    validarResultado
];

module.exports = {
    validarRegistro,
    validarLogin,
    validarCrearSolicitud,
    validarActualizarSolicitud,
    validarActualizarSolicitudParcial
};
