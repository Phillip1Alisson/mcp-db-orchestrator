import { describe, it, expect, beforeEach } from '@jest/globals';
import { ContextService } from '@/domain/services/ContextService.js';
import { Context } from '@/domain/entities/Context.js';
import { ContextValidationError } from '@/domain/errors/ContextValidationError.js';

describe('ContextService', () => {
  let service;

  beforeEach(() => {
    service = new ContextService();
  });

  describe('setProject', () => {
    it('should set project in context', () => {
      service.setProject('test_project');
      const context = service.getContext();

      expect(context.project).toBe('test_project');
      expect(context.hasProject()).toBe(true);
    });

    it('should clear environment, connection and database when project changes', () => {
      service.setProject('project1');
      service.setEnvironment('prod');
      service.setConnection('mysql_main');
      service.useDatabase('test_db');

      service.setProject('project2');
      const context = service.getContext();

      expect(context.project).toBe('project2');
      expect(context.environment).toBeNull();
      expect(context.connection).toBeNull();
      expect(context.database).toBeNull();
    });
  });

  describe('setEnvironment', () => {
    it('should throw error when project is not set', () => {
      expect(() => service.setEnvironment('prod')).toThrow(ContextValidationError);
    });

    it('should set environment when project is set', () => {
      service.setProject('test_project');
      service.setEnvironment('prod');
      const context = service.getContext();

      expect(context.environment).toBe('prod');
      expect(context.hasEnvironment()).toBe(true);
    });

    it('should clear connection and database when environment changes', () => {
      service.setProject('test_project');
      service.setEnvironment('prod');
      service.setConnection('mysql_main');
      service.useDatabase('test_db');

      service.setEnvironment('dev');
      const context = service.getContext();

      expect(context.environment).toBe('dev');
      expect(context.connection).toBeNull();
      expect(context.database).toBeNull();
    });
  });

  describe('setConnection', () => {
    it('should throw error when project is not set', () => {
      expect(() => service.setConnection('mysql_main')).toThrow(ContextValidationError);
    });

    it('should throw error when environment is not set', () => {
      service.setProject('test_project');
      expect(() => service.setConnection('mysql_main')).toThrow(ContextValidationError);
    });

    it('should set connection when project and environment are set', () => {
      service.setProject('test_project');
      service.setEnvironment('prod');
      service.setConnection('mysql_main');
      const context = service.getContext();

      expect(context.connection).toBe('mysql_main');
      expect(context.hasConnection()).toBe(true);
    });

    it('should clear database when connection changes', () => {
      service.setProject('test_project');
      service.setEnvironment('prod');
      service.setConnection('mysql_main');
      service.useDatabase('test_db');

      service.setConnection('postgres_main');
      const context = service.getContext();

      expect(context.connection).toBe('postgres_main');
      expect(context.database).toBeNull();
    });
  });

  describe('useDatabase', () => {
    it('should throw error when project is not set', () => {
      expect(() => service.useDatabase('test_db')).toThrow(ContextValidationError);
    });

    it('should throw error when environment is not set', () => {
      service.setProject('test_project');
      expect(() => service.useDatabase('test_db')).toThrow(ContextValidationError);
    });

    it('should throw error when connection is not set', () => {
      service.setProject('test_project');
      service.setEnvironment('prod');
      expect(() => service.useDatabase('test_db')).toThrow(ContextValidationError);
    });

    it('should set database when all prerequisites are set', () => {
      service.setProject('test_project');
      service.setEnvironment('prod');
      service.setConnection('mysql_main');
      service.useDatabase('test_db');
      const context = service.getContext();

      expect(context.database).toBe('test_db');
      expect(context.hasDatabase()).toBe(true);
    });
  });

  describe('getContext', () => {
    it('should return copy of context (immutability)', () => {
      service.setProject('test_project');
      const context1 = service.getContext();
      const context2 = service.getContext();

      expect(context1).not.toBe(context2);
      expect(context1.project).toBe(context2.project);
    });

    it('should return context with all fields', () => {
      service.setProject('test_project');
      service.setEnvironment('prod');
      service.setConnection('mysql_main');
      service.useDatabase('test_db');

      const context = service.getContext();
      expect(context.project).toBe('test_project');
      expect(context.environment).toBe('prod');
      expect(context.connection).toBe('mysql_main');
      expect(context.database).toBe('test_db');
    });
  });

  describe('validate', () => {
    it('should return true when all required fields are present', () => {
      service.setProject('test_project');
      service.setEnvironment('prod');
      service.setConnection('mysql_main');

      const isValid = service.validate(['project', 'environment', 'connection']);
      expect(isValid).toBe(true);
    });

    it('should throw error when required fields are missing', () => {
      service.setProject('test_project');

      expect(() => {
        service.validate(['project', 'environment', 'connection']);
      }).toThrow(ContextValidationError);
    });

    it('should validate database requirement', () => {
      service.setProject('test_project');
      service.setEnvironment('prod');
      service.setConnection('mysql_main');

      expect(() => {
        service.validate(['project', 'environment', 'connection', 'database']);
      }).toThrow(ContextValidationError);

      service.useDatabase('test_db');
      const isValid = service.validate([
        'project',
        'environment',
        'connection',
        'database',
      ]);
      expect(isValid).toBe(true);
    });
  });
});
