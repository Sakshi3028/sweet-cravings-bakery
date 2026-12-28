import mongoose from 'mongoose'

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
}

export const getHealthStatus = (req, res) => {
  const readyState = mongoose.connection.readyState
  const dbStatus = DB_STATES[readyState] || 'unknown'
  const isDbConnected = readyState === 1

  res.status(isDbConnected ? 200 : 503).json({
    success: isDbConnected,
    status: isDbConnected ? 'ok' : 'degraded',
    server: {
      status: 'running',
      environment: process.env.NODE_ENV || 'development',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
    database: {
      status: dbStatus,
      name: mongoose.connection.name || null,
    },
  })
}
