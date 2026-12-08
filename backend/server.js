import express from 'express';
import cors from 'cors';
import env from './config/env.js';
import connectDB from './config/db.js';
import { registerAppointmentListeners } from './listeners/appointmentListeners.js';
import { ensureInitialDoctors } from './utils/seedDoctors.js';
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import doctorRoutes from './routes/doctorRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';

const app = express();

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

registerAppointmentListeners();

app.get('/', (req, res) => {
  res.json({
    success: true,
    name: 'MediSlot Clinic Appointment Booking API',
    health: '/api/health',
  });
});

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);

app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();
    await ensureInitialDoctors();
  } catch (err) {
    console.warn(
      `Starting API server without active MongoDB connection (${err.message}). DB-backed endpoints will return 503 until MongoDB is reachable.`
    );
  }

  const server = app.listen(env.PORT, () => {
    console.log(`MediSlot backend listening on http://localhost:${env.PORT}`);
  });

  if (process.argv.includes('--check')) {
    server.close(() => {
      console.log('Backend startup check passed.');
      process.exit(0);
    });
  }
};

startServer();

export default app;
