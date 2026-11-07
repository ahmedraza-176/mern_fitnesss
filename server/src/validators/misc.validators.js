const { z, objectId, text, email, page, limit } = require('./common');
const C = require('../config/constants');

exports.aiChat = z.object({
  message: text(1, 2000),
  conversationId: objectId.nullable().optional()
});
const planSchema = z.object({
  name: text(2, 100),
  description: z.string().max(500).optional(),
  category: z.string().max(30).optional(),
  scheduledDays: z.array(z.string()).max(7).optional(),
  tags: z.array(z.string().max(30)).max(10).optional(),
  exercises: z.array(z.object({
    name: text(1, 100),
    muscleGroup: z.string().max(40).optional(),
    notes: z.string().max(300).optional(),
    sets: z.array(z.object({ reps: z.number().min(1).max(1000), weightKg: z.number().min(0).max(2000).optional(), restSeconds: z.number().min(0).max(3600).optional() })).min(1).max(8)
  })).min(1).max(12)
});
exports.planSchema = planSchema;
exports.aiPlanSave = z.object({ plan: planSchema });

exports.supportTicket = z.object({ name: text(2, 80), email, subject: text(3, 120), message: text(10, 3000) });
exports.notificationQuery = z.object({ page, limit: limit(50, 20) });
exports.reportQuery = z.object({ days: z.coerce.number().int().min(7).max(365).default(30) });
exports.exportParams = z.object({ type: z.enum(['workouts', 'nutrition', 'progress']) });

exports.adminUserUpdate = z.object({ role: z.enum(['user', 'admin']).optional(), isActive: z.boolean().optional() });
exports.adminTicketUpdate = z.object({ status: z.enum(['open', 'in_progress', 'resolved']) });
exports.adminListQuery = z.object({ page, limit: limit(50, 10), search: z.string().trim().max(100).default(''), status: z.string().max(20).optional() });
exports.adminFood = z.object({
  name: text(2, 120),
  category: z.string().trim().max(40).default('Other'),
  servingSize: z.number().min(0.1).default(100),
  servingUnit: z.string().trim().max(30).default('g'),
  calories: z.number().min(0), protein: z.number().min(0).default(0), carbs: z.number().min(0).default(0), fat: z.number().min(0).default(0)
});
exports.idParam = z.object({ id: objectId });
