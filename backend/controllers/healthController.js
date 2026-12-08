import mongoose from 'mongoose';

export const getHealth = (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(200).json({
    success: true,
    service: 'MediSlot API',
    status: 'ok',
    database: dbReady ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
};
