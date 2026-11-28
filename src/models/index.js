const Product = require('./Product');
const Category = require('./Category');
const User = require('./User');
const Role = require('./Role');

// Un producto pertenece a una categoría (crea la columna CategoryId en products)
Category.hasMany(Product, { foreignKey: 'CategoryId' });
Product.belongsTo(Category, { foreignKey: 'CategoryId' });

// Un usuario tiene un rol (crea la columna RoleId en users)
Role.hasMany(User, { foreignKey: 'RoleId' });
User.belongsTo(Role, { foreignKey: 'RoleId' });

module.exports = { Product, Category, User, Role };
