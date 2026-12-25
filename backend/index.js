import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDb } from './db.js';
import ghgRoutes from './routes/ghg.js';
import biodiversityRoutes from './routes/biodiversity.js';
import authRoutes from './routes/auth.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Quick health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'qhse-backend' });
});

// Login API Endpoint
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  // Test credentials (later this can check a users table)
  if (email === 'admin@qhse.com' && password === '123456') {
    return res.json({
      success: true,
      message: 'Login successful!',
      user: { name: 'QHSE Admin', role: 'Admin' },
    });
  }

  return res.status(401).json({
    success: false,
    message: 'Invalid email or password',
  });
});
app.use('/api/auth', authRoutes);
app.use('/api/ghg', ghgRoutes);
app.use('/api/biodiversity', biodiversityRoutes);

// Any error inside a route ends up here
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Server error', detail: err.message });
});

initDb()
  .then(() => {
    const server = app.listen(PORT, () => {
      console.log(`Backend running on http://localhost:${PORT}`);
    });

    server.on('error', (err) => {
      console.error('Server listen error:', err.message);
      process.exit(1);
    });
  })
  .catch((err) => {
    console.error('Could not connect to MySQL / create tables:', err.message);
    process.exit(1);
  });