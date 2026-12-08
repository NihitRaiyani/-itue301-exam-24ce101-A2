import express from 'express';
import cors from 'cors';
import env from './config/env.js';
import connectDB from './config/db.js';
import { requestLogger } from './middleware/requestLogger.js';
import { registerAppointmentListeners } from './listeners/appointmentListeners.js';
import { ensureInitialDoctors } from './utils/seedDoctors.js';
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import doctorRoutes from './routes/doctorRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';

export const createApp = () => {
  const app = express();

  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(requestLogger);

  registerAppointmentListeners();

  app.get('/', (req, res) => {
    res.json({
      success: true,
      name: 'MediSlot Clinic Appointment Booking API',
      version: 'v1',
      health: '/api/v1/health',
    });
  });

  app.use('/api/v1/health', healthRoutes);
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/doctors', doctorRoutes);
  app.use('/api/v1/appointments', appointmentRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};

const app = createApp();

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

const isDirectRun =
  process.argv[1] && process.argv[1].endsWith('server.js');

if (isDirectRun) {
  startServer();
}

export default app;
