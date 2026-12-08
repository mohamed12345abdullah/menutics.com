import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger.js';
import menuRoutes from './modules/menu/menu.routes.js';
import { notFoundMiddleware } from './middlewares/not-found.middleware.js';
import { errorMiddleware } from './middlewares/error.middleware.js';

const app = express();

const API_PREFIX = '/api/v1';

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use(`${API_PREFIX}/menu`, menuRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
