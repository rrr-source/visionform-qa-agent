import 'dotenv/config';
import Fastify from 'fastify';
import { healthRoutes } from './routes/health';
import { runRoutes } from './routes/run';

const app = Fastify({ logger: true });

app.register(healthRoutes, { prefix: '/api' });
app.register(runRoutes, { prefix: '/api' });

const port = Number(process.env.PORT || 8080);
const host = '0.0.0.0';

app.listen({ port, host }).catch((err) => {
  app.log.error(err);
  process.exit(1);
});