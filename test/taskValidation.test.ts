import { strict as assert } from 'assert';
import Joi from 'joi';
import { validateTaskSchema, validateTaskIdParam, parsePagination } from '../src/utils/taskValidation';
import { TaskPriorityType, TaskStatusType } from '../src/models/task';

describe('Task Validation Schema', () => {
  it('should validate a correct task object', async () => {
    const task = {
      title: 'Complete project',
      description: 'Finish the task management API',
      status: TaskStatusType.PENDING,
      priority: TaskPriorityType.HIGH,
      dueDate: new Date(),
      userId: '60d21b4667d0d8992e610c85',
    };

    try {
      await validateTaskSchema.validateAsync(task);
      assert.ok(true); 
    } catch (err) {
      assert.fail('Validation should not fail for a valid task object');
    }
  });

  it('should fail validation for an invalid status', async () => {
    const task = {
      title: 'Complete project',
      description: 'Finish the task management API',
      status: 'unknown',
      priority: TaskPriorityType.HIGH,
      dueDate: new Date(),
      userId: '60d21b4667d0d8992e610c85',
    };

    try {
      await validateTaskSchema.validateAsync(task);
      assert.fail('Validation should fail for invalid status');
    } catch (err) {
      const joiError = err as Joi.ValidationError;
      assert.ok(joiError.details[0].message.includes('"status" must be one of'));
    }
  });

  it('should fail validation for a missing due date', async () => {
    const task = {
      title: 'Complete project',
      description: 'Finish the task management API',
      status: TaskStatusType.PENDING,
      priority: TaskPriorityType.HIGH,
      userId: '60d21b4667d0d8992e610c85',
    };

    try {
      await validateTaskSchema.validateAsync(task);
      assert.fail('Validation should fail for missing due date');
    } catch (err) {
      const joiError = err as Joi.ValidationError;
      assert.ok(joiError.details[0].message.includes('"dueDate" is required'));
    }
  });
});

describe('Task ID Validation', () => {
  it('should validate a correct task ID', async () => {
    const params = { taskId: '60d21b4667d0d8992e610c85' };

    try {
      await validateTaskIdParam.validateAsync(params);
      assert.ok(true);
    } catch (err) {
      assert.fail('Validation should not fail for a valid task ID');
    }
  });

  it('should fail validation for an incorrect task ID format', async () => {
    const params = { taskId: 'invalid-task-id' };

    try {
      await validateTaskIdParam.validateAsync(params);
      assert.fail('Validation should fail for an invalid task ID format');
    } catch (err) {
      const joiError = err as Joi.ValidationError;
      assert.ok(joiError.details[0].message.includes('fails to match the required pattern'));
    }
  });

  it('should fail validation for a missing task ID', async () => {
    const params = {};

    try {
      await validateTaskIdParam.validateAsync(params);
      assert.fail('Validation should fail for missing task ID');
    } catch (err) {
      const joiError = err as Joi.ValidationError;
      assert.ok(joiError.details[0].message.includes('"taskId" is required'));
    }
  });
});

describe('Pagination Validation', () => {
  it('should return defaults when page and limit are omitted', () => {
    assert.deepEqual(parsePagination(undefined, undefined), { page: 1, limit: 10 });
  });

  it('should parse valid positive integer strings', () => {
    assert.deepEqual(parsePagination('3', '25'), { page: 3, limit: 25 });
  });

  it('should fall back to defaults for zero, negative, non-numeric, or array values', () => {
    assert.deepEqual(parsePagination('0', '0'), { page: 1, limit: 10 });
    assert.deepEqual(parsePagination('-2', '-5'), { page: 1, limit: 10 });
    assert.deepEqual(parsePagination('abc', 'xyz'), { page: 1, limit: 10 });
    assert.deepEqual(parsePagination(['1', '2'], ['5']), { page: 1, limit: 10 });
  });

  it('should clamp limit to 100', () => {
    assert.deepEqual(parsePagination('2', '500'), { page: 2, limit: 100 });
  });
});
