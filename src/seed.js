const bcrypt = require('bcryptjs');
const { Role, User, Category, Product } = require('./models');

// Datos iniciales: roles, usuarios de prueba y categorías
const seed = async () => {
  for (const nombre of ['ADMIN', 'CUSTOMER']) {
    await Role.findOrCreate({ where: { nombre } });
  }

  const admin = await Role.findOne({ where: { nombre: 'ADMIN' } });
  const customer = await Role.findOne({ where: { nombre: 'CUSTOMER' } });

  const usuarios = [
    { nombre: 'Administrador', email: 'admin@productstore.com', password: 'Admin123!', RoleId: admin.id },
    { nombre: 'Cliente Demo', email: 'cliente@productstore.com', password: 'Cliente123!', RoleId: customer.id }
  ];
  for (const u of usuarios) {
    const existe = await User.findOne({ where: { email: u.email } });
    if (!existe) await User.create({ ...u, password: await bcrypt.hash(u.password, 10) });
  }

  const categorias = {};
  for (const nombre of ['Computadoras', 'Periféricos', 'Audio', 'Almacenamiento', 'Wearables']) {
    const [cat] = await Category.findOrCreate({ where: { nombre } });
    categorias[nombre] = cat.id;
  }

  // Asigna categoría a los productos de prueba que todavía no tienen una
  const reglas = [
    [/laptop|monitor/i, 'Computadoras'],
    [/mouse|teclado|webcam/i, 'Periféricos'],
    [/aud[ií]fono|parlante/i, 'Audio'],
    [/ssd|disco|usb/i, 'Almacenamiento'],
    [/watch|band/i, 'Wearables']
  ];
  const sinCategoria = await Product.findAll({ where: { CategoryId: null } });
  for (const p of sinCategoria) {
    const regla = reglas.find(([re]) => re.test(p.nombre));
    if (regla) await p.update({ CategoryId: categorias[regla[1]] });
  }
};

module.exports = seed;
