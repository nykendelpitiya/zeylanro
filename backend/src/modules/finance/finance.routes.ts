import { Router } from 'express';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware';
import {
  createExpenseController,
  deleteExpenseController,
  getAnalyticsOverviewController,
  getAnalyticsUtilizationController,
  getMonthlyPerformanceController,
  listExpensesController,
  updateExpenseController,
} from './finance.controller';

// Strict MANAGER+ RBAC: Standard STAFF accounts cannot access revenue, profit, or expenses
export const adminFinanceRouter = Router();
adminFinanceRouter.use(
  ['/expenses', '/analytics'],
  requireAuth,
  requireRole('SUPER_ADMIN', 'AGENCY_ADMIN', 'MANAGER')
);

adminFinanceRouter.get('/expenses', listExpensesController);
adminFinanceRouter.post('/expenses', createExpenseController);
adminFinanceRouter.patch('/expenses/:id', updateExpenseController);
adminFinanceRouter.delete('/expenses/:id', deleteExpenseController);

adminFinanceRouter.get('/analytics/overview', getAnalyticsOverviewController);
adminFinanceRouter.get('/analytics/monthly-performance', getMonthlyPerformanceController);
adminFinanceRouter.get('/analytics/utilization', getAnalyticsUtilizationController);
