require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const giftRoutes = require('./routes/giftRoutes');
//const seedGifts = require('./seed/seedGifts');

const app = express();
const PORT = process.env.PORT || 5000;
const clientPath = path.join(__dirname, '../client');

const allowedOrigins = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
  : ['*'];

const corsOptions = {
  origin: allowedOrigins.includes('*') ? '*' : allowedOrigins
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'babyshower-regalos',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/gifts', giftRoutes);

app.use(express.static(clientPath));

app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ message: 'Ruta API no encontrada.' });
  }

  return res.sendFile(path.join(clientPath, 'index.html'));
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({
    message: 'Ocurrio un error inesperado en el servidor.'
  });
});

const startServer = async () => {
  try {
    await connectDB();
    //await seedGifts();

    app.listen(PORT, () => {
      console.log(`Servidor escuchando en el puerto ${PORT}.`);
    });
  } catch (error) {
    console.error('No se pudo iniciar el servidor:', error.message);
    process.exit(1);
  }
};

startServer();
