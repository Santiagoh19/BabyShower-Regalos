const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('Falta MONGO_URI en las variables de entorno.');
  }

  await mongoose.connect(mongoUri);
  console.log('MongoDB conectado correctamente.');
};

module.exports = connectDB;
