const app = require('./app');
const sequelize = require('./config/database');
const seed = require('./seed');
require('./models');
require('dotenv').config();

const PORT = process.env.PORT || 3001;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('Falta configurar JWT_SECRET en las variables de entorno');
    }

    await sequelize.authenticate();
    console.log('Conexión a la base de datos establecida');

    await sequelize.sync({ alter: true });
    console.log('Modelos sincronizados');

    await seed();
    console.log('Datos iniciales listos (roles, usuarios y categorías)');

    app.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Error al iniciar el servidor:', error);
    process.exit(1);
  }
};

startServer();
