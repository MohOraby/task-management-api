import Joi from 'joi';
import { ITask, TaskPriorityType, TaskStatusType } from '../models/task';

export const validateTaskSchema = Joi.object<ITask>({
  title: Joi.string().min(3).max(100).required(),
  description: Joi.string().allow('').optional(),
  status: Joi.string().valid(...Object.values(TaskStatusType)).required(),
  priority: Joi.string().valid(...Object.values(TaskPriorityType)).required(),
  dueDate: Joi.date().required(),
  userId: Joi.string().required()
});

export const validateTaskIdParam = Joi.object({
  taskId: Joi.string().required().pattern(/^[0-9a-fA-F]{24}$/)
});

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

export function parsePagination(page: unknown, limit: unknown): { page: number; limit: number } {
  const rawPage = typeof page === 'string' || typeof page === 'number' ? Number.parseInt(String(page), 10) : Number.NaN;
  const rawLimit = typeof limit === 'string' || typeof limit === 'number' ? Number.parseInt(String(limit), 10) : Number.NaN;

  const parsedPage = Number.isNaN(rawPage) || rawPage < 1 ? DEFAULT_PAGE : rawPage;
  const parsedLimit = Number.isNaN(rawLimit) || rawLimit < 1 ? DEFAULT_LIMIT : Math.min(MAX_LIMIT, rawLimit);

  return { page: parsedPage, limit: parsedLimit };
}