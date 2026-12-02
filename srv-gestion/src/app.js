import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

import apiRoutes from './routes/index.js';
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
    service: 'srv-gestion',
    message: 'Microservicio de gestión de personal activo'
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'srv-gestion'
  });
});

app.use('/api', apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
