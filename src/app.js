import path from 'node:path';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger.js';
import { corsMiddleware } from './middlewares/cors.middleware.js';
import { errorMiddleware } from './middlewares/error.middleware.js';
import { notFoundMiddleware } from './middlewares/not-found.middleware.js';
import menuRoutes from './modules/menu/menu.routes.js';

const app = express();

const API_PREFIX = '/api/v1';
const publicDir = path.resolve(import.meta.dirname, '../public');

app.set('trust proxy', 1);

app.use(express.static(publicDir));

app.get('/', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.use(corsMiddleware);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use(`${API_PREFIX}/menu`, menuRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
