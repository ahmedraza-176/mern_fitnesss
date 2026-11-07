const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate.middleware');
const { requireAuth, requireAdmin } = require('../middleware/auth.middleware');
const { aiLimiter, supportLimiter } = require('../middleware/rateLimiters');
const V = require('../validators/misc.validators');
const ai = require('../controllers/ai.controller');
const dashboard = require('../controllers/dashboard.controller');
const notifications = require('../controllers/notification.controller');
const support = require('../controllers/support.controller');
const admin = require('../controllers/admin.controller');
const reports = require('../controllers/report.controller');

const dashboardRouter = express.Router();
dashboardRouter.get('/', requireAuth, asyncHandler(dashboard.overview));

const aiRouter = express.Router();
aiRouter.use(requireAuth);
aiRouter.get('/status', ai.status);
aiRouter.get('/suggestions', asyncHandler(ai.suggestions));
aiRouter.post('/chat', aiLimiter, validate({ body: V.aiChat }), asyncHandler(ai.chat));
aiRouter.get('/conversations', asyncHandler(ai.listConversations));
aiRouter.get('/conversations/:id', validate({ params: V.idParam }), asyncHandler(ai.getConversation));
aiRouter.delete('/conversations/:id', validate({ params: V.idParam }), asyncHandler(ai.deleteConversation));
aiRouter.post('/plan', aiLimiter, asyncHandler(ai.plan));
aiRouter.post('/plan/save', validate({ body: V.aiPlanSave }), asyncHandler(ai.savePlan));

const notificationRouter = express.Router();
notificationRouter.use(requireAuth);
notificationRouter.get('/', validate({ query: V.notificationQuery }), asyncHandler(notifications.list));
notificationRouter.post('/check-reminders', asyncHandler(notifications.checkReminders));
notificationRouter.patch('/read-all', asyncHandler(notifications.markAllRead));
notificationRouter.patch('/:id/read', validate({ params: V.idParam }), asyncHandler(notifications.markRead));
notificationRouter.delete('/:id', validate({ params: V.idParam }), asyncHandler(notifications.remove));

const supportRouter = express.Router();
supportRouter.post('/', supportLimiter, validate({ body: V.supportTicket }), asyncHandler(support.createTicket));

const reportRouter = express.Router();
reportRouter.use(requireAuth);
reportRouter.get('/summary', validate({ query: V.reportQuery }), asyncHandler(reports.summary));
reportRouter.get('/export/:type', validate({ params: V.exportParams }), asyncHandler(reports.exportCsv));

const adminRouter = express.Router();
adminRouter.use(requireAdmin);
adminRouter.get('/overview', asyncHandler(admin.overview));
adminRouter.get('/users', validate({ query: V.adminListQuery }), asyncHandler(admin.listUsers));
adminRouter.patch('/users/:id', validate({ params: V.idParam, body: V.adminUserUpdate }), asyncHandler(admin.updateUser));
adminRouter.get('/support', validate({ query: V.adminListQuery }), asyncHandler(admin.listTickets));
adminRouter.patch('/support/:id', validate({ params: V.idParam, body: V.adminTicketUpdate }), asyncHandler(admin.updateTicket));
adminRouter.get('/foods', validate({ query: V.adminListQuery }), asyncHandler(admin.listFoods));
adminRouter.post('/foods', validate({ body: V.adminFood }), asyncHandler(admin.createFood));
adminRouter.delete('/foods/:id', validate({ params: V.idParam }), asyncHandler(admin.deleteFood));

module.exports = { dashboardRouter, aiRouter, notificationRouter, supportRouter, reportRouter, adminRouter };
