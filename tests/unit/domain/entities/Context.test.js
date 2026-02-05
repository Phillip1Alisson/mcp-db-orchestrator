import { describe, it, expect } from '@jest/globals';
import { Context } from '@/domain/entities/Context.js';
import { ContextValidationError } from '@/domain/errors/ContextValidationError.js';

describe('Context', () => {
  describe('constructor', () => {
    it('should create context with null values by default', () => {
      const context = new Context();
      expect(context.project).toBeNull();
      expect(context.environment).toBeNull();
      expect(context.connection).toBeNull();
      expect(context.database).toBeNull();
    });

    it('should create context with provided values', () => {
      const context = new Context({
        project: 'test_project',
        environment: 'prod',
        connection: 'mysql_main',
        database: 'test_db',
      });

      expect(context.project).toBe('test_project');
      expect(context.environment).toBe('prod');
      expect(context.connection).toBe('mysql_main');
      expect(context.database).toBe('test_db');
    });
  });

  describe('hasProject', () => {
    it('should return false when project is null', () => {
      const context = new Context();
      expect(context.hasProject()).toBe(false);
    });

    it('should return true when project is set', () => {
      const context = new Context({ project: 'test_project' });
      expect(context.hasProject()).toBe(true);
    });
  });

  describe('hasEnvironment', () => {
    it('should return false when environment is null', () => {
      const context = new Context();
      expect(context.hasEnvironment()).toBe(false);
    });

    it('should return true when environment is set', () => {
      const context = new Context({ environment: 'prod' });
      expect(context.hasEnvironment()).toBe(true);
    });
  });

  describe('hasConnection', () => {
    it('should return false when connection is null', () => {
      const context = new Context();
      expect(context.hasConnection()).toBe(false);
    });

    it('should return true when connection is set', () => {
      const context = new Context({ connection: 'mysql_main' });
      expect(context.hasConnection()).toBe(true);
    });
  });

  describe('hasDatabase', () => {
    it('should return false when database is null', () => {
      const context = new Context();
      expect(context.hasDatabase()).toBe(false);
    });

    it('should return true when database is set', () => {
      const context = new Context({ database: 'test_db' });
      expect(context.hasDatabase()).toBe(true);
    });
  });

  describe('hasRequiredFields', () => {
    it('should return true when all required fields are present', () => {
      const context = new Context({
        project: 'test_project',
        environment: 'prod',
        connection: 'mysql_main',
      });

      expect(
        context.hasRequiredFields(['project', 'environment', 'connection'])
      ).toBe(true);
    });

    it('should return false when any required field is missing', () => {
      const context = new Context({
        project: 'test_project',
        environment: 'prod',
      });

      expect(
        context.hasRequiredFields(['project', 'environment', 'connection'])
      ).toBe(false);
    });

    it('should return true when database is required and present', () => {
      const context = new Context({
        project: 'test_project',
        environment: 'prod',
        connection: 'mysql_main',
        database: 'test_db',
      });

      expect(
        context.hasRequiredFields([
          'project',
          'environment',
          'connection',
          'database',
        ])
      ).toBe(true);
    });
  });

  describe('withProject', () => {
    it('should return new context with project set', () => {
      const context = new Context();
      const newContext = context.withProject('test_project');

      expect(newContext.project).toBe('test_project');
      expect(context.project).toBeNull();
    });

    it('should preserve other fields', () => {
      const context = new Context({ environment: 'prod' });
      const newContext = context.withProject('test_project');

      expect(newContext.project).toBe('test_project');
      expect(newContext.environment).toBe('prod');
    });
  });

  describe('withEnvironment', () => {
    it('should return new context with environment set', () => {
      const context = new Context({ project: 'test_project' });
      const newContext = context.withEnvironment('prod');

      expect(newContext.environment).toBe('prod');
      expect(context.environment).toBeNull();
    });
  });

  describe('withConnection', () => {
    it('should return new context with connection set', () => {
      const context = new Context({
        project: 'test_project',
        environment: 'prod',
      });
      const newContext = context.withConnection('mysql_main');

      expect(newContext.connection).toBe('mysql_main');
      expect(context.connection).toBeNull();
    });
  });

  describe('withDatabase', () => {
    it('should return new context with database set', () => {
      const context = new Context({
        project: 'test_project',
        environment: 'prod',
        connection: 'mysql_main',
      });
      const newContext = context.withDatabase('test_db');

      expect(newContext.database).toBe('test_db');
      expect(context.database).toBeNull();
    });
  });

  describe('toJSON', () => {
    it('should return plain object representation', () => {
      const context = new Context({
        project: 'test_project',
        environment: 'prod',
        connection: 'mysql_main',
        database: 'test_db',
      });

      const json = context.toJSON();
      expect(json).toEqual({
        project: 'test_project',
        environment: 'prod',
        connection: 'mysql_main',
        database: 'test_db',
      });
    });
  });
});
