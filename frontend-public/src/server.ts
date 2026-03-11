import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();
const cmsApiBase = process.env['CMS_API_BASE_URL'] ?? 'http://localhost:5005/api';

app.use('/api', async (req, res) => {
  const path = req.originalUrl.startsWith('/api') ? req.originalUrl.slice('/api'.length) : req.originalUrl;
  const targetUrl = `${cmsApiBase}${path}`;

  try {
    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers: {
        accept: req.headers['accept'] ?? 'application/json',
      },
    });

    const body = await upstream.arrayBuffer();
    const contentType = upstream.headers.get('content-type');
    if (contentType) {
      res.setHeader('content-type', contentType);
    }

    res.status(upstream.status).send(Buffer.from(body));
  } catch {
    res.status(502).json({
      data: null,
      error: {
        code: 'api_unavailable',
        message: 'CMS API unavailable during server-side render.',
      },
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    });
  }
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
