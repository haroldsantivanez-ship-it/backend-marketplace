const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Role } = require('../models');

const crearToken = (user) =>
  jwt.sign(
    { id: user.id, nombre: user.nombre, email: user.email, role: user.Role.nombre },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );

const publico = (user) => ({
  id: user.id,
  nombre: user.nombre,
  email: user.email,
  role: user.Role.nombre
});

exports.register = async (req, res) => {
  try {
    const { nombre, email, password } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({ success: false, message: 'Nombre, correo y contraseña son requeridos', data: null });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'La contraseña debe tener al menos 6 caracteres', data: null });
    }

    const correo = email.toLowerCase().trim();
    const existe = await User.findOne({ where: { email: correo } });
    if (existe) {
      return res.status(409).json({ success: false, message: 'El correo ya está registrado', data: null });
    }

    // Todo usuario nuevo se registra como CUSTOMER
    const role = await Role.findOne({ where: { nombre: 'CUSTOMER' } });
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ nombre, email: correo, password: hash, RoleId: role.id });
    user.Role = role;

    res.status(201).json({
      success: true,
      message: 'Usuario registrado correctamente',
      data: { token: crearToken(user), user: publico(user) }
    });
  } catch (error) {
    console.error('Error al registrar usuario:', error);
    res.status(500).json({ success: false, message: 'Error al registrar usuario', data: null });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Correo y contraseña son requeridos', data: null });
    }

    const user = await User.findOne({ where: { email: email.toLowerCase().trim() }, include: Role });
    const valido = user && (await bcrypt.compare(password, user.password));

    if (!valido) {
      return res.status(401).json({ success: false, message: 'Correo o contraseña incorrectos', data: null });
    }

    res.json({
      success: true,
      message: 'Inicio de sesión correcto',
      data: { token: crearToken(user), user: publico(user) }
    });
  } catch (error) {
    console.error('Error al iniciar sesión:', error);
    res.status(500).json({ success: false, message: 'Error al iniciar sesión', data: null });
  }
};

exports.me = async (req, res) => {
  res.json({ success: true, message: 'Usuario autenticado', data: req.user });
};
