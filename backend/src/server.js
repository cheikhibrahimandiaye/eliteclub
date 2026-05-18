require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const membreRoutes = require('./routes/membres');
const seanceRoutes = require('./routes/seances');
const evaluationRoutes = require('./routes/evaluations');
const adminRoutes = require('./routes/admin');

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || 'https://eliteclub-flax.vercel.app',
  credentials: true,
}));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/membres', membreRoutes);
app.use('/api/seances', seanceRoutes);
app.use('/api', evaluationRoutes);
app.use('/api', adminRoutes);

app.get('/', (req, res) => res.json({ message: 'Élite Club API — opérationnelle' }));

app.use((req, res) => res.status(404).json({ message: 'Route introuvable.' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Serveur démarré sur le port ${PORT}`));
