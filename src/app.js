import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

import reporteRoutes from './routes/reporte.routes.js';
import { notFoundHandler, errorHandler } from './utils/errors.js';

const app = express();

app.use(helmet());

const corsOrigin = process.env.CORS_ORIGIN;

if (!corsOrigin || corsOrigin === '*') {
  app.use(cors());
} else {
  app.use(
    cors({
      origin: corsOrigin.split(',').map((value) => value.trim())
    })
  );
}

app.use(express.json({ limit: '10kb' }));

app.get('/', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'srv-reportes',
    message: 'Microservicio de reportes activo'
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'srv-reportes'
  });
});

app.use('/api/reportes', reporteRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
