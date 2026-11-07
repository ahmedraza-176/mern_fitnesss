const router = require('express').Router();
const { exerciseRouter, foodRouter } = require('./library.routes');
const { nutritionRouter, progressRouter, goalRouter } = require('./tracking.routes');
const { dashboardRouter, aiRouter, notificationRouter, supportRouter, reportRouter, adminRouter } = require('./misc.routes');

router.get('/health', (req, res) => res.json({ status: 'ok', service: 'elevfit-api', timestamp: new Date().toISOString() }));

router.use('/auth', require('./auth.routes'));
router.use('/profile', require('./profile.routes'));
router.use('/dashboard', dashboardRouter);
router.use('/workouts', require('./workout.routes'));
router.use('/calendar', require('./calendar.routes'));
router.use('/exercises', exerciseRouter);
router.use('/foods', foodRouter);
router.use('/nutrition', nutritionRouter);
router.use('/progress', progressRouter);
router.use('/goals', goalRouter);
router.use('/ai', aiRouter);
router.use('/notifications', notificationRouter);
router.use('/reports', reportRouter);
router.use('/support', supportRouter);
router.use('/admin', adminRouter);

module.exports = router;
