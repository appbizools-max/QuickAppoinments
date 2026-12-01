/**
 * Application-level configuration factory.
 * TODO: Expand with CORS origins, rate limiting, and pagination defaults.
 */
export const appConfig = () => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 3001),
  apiPrefix: 'api/v1',
  swaggerPath: 'api/docs',
});

