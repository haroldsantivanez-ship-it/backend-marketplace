const jwt = require('jsonwebtoken');

// Verifica que la petición traiga un token JWT válido
exports.verifyToken = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Token requerido', data: null });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Token inválido o expirado', data: null });
  }
};

// Permite el acceso solo a los roles indicados
exports.requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'No tienes permisos para esta acción', data: null });
  }
  next();
};
