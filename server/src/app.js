const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const { nodeEnv, isProduction, isTest } = require('./config/env');
const { corsMiddleware, blockForeignOrigins } = require('./middleware/cors');
const { notFoundHandler, errorHandler } = require('./middleware/error.middleware');
const { UPLOADS_ROOT, PUBLIC_PREFIX } = require('./utils/upload');
const routes = require('./routes');

const app = express();

app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(compression());
app.use(corsMiddleware);
app.use(blockForeignOrigins);
app.use(cookieParser());
app.use(express.json({ limit: '100kb' }));

app.use((req, res, next) => { if (req.body === undefined) req.body = {}; next(); });
if (!isTest) app.use(morgan(isProduction ? 'combined' : 'dev'));
if (!isProduction && !isTest) console.log(`Starting in ${nodeEnv} mode`);

app.use(PUBLIC_PREFIX, express.static(UPLOADS_ROOT, { maxAge: '7d', index: false, dotfiles: 'ignore' }));

app.use('/api', routes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
