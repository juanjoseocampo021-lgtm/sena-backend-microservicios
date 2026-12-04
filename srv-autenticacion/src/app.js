import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

import authRoutes from './routes/auth.routes.js';
import { requestContext } from './middlewares/request-context.js';
import { notFoundHandler, errorHandler } from './utils/errors.js';

const app = express();

app.use(requestContext);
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
    service: 'srv-autenticacion',
    message: 'Microservicio de autenticación activo'
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'srv-autenticacion'
  });
});

app.use('/api/auth', authRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
