import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import {
  setProject,
  setEnvironment,
  setConnection,
  useDatabase,
} from '@/application/tools/ContextTools.js';
import { ContextService } from '@/domain/services/ContextService.js';
import { ContextValidationError } from '@/domain/errors/ContextValidationError.js';

describe('ContextTools', () => {
  let contextService;

  beforeEach(() => {
    contextService = new ContextService();
  });

  describe('setProject', () => {
    it('should set project in context', async () => {
      const result = await setProject(contextService, { project: 'test_project' });

      expect(result.success).toBe(true);
      expect(result.context.project).toBe('test_project');
    });

    it('should return error when project is not provided', async () => {
      const result = await setProject(contextService, {});

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('setEnvironment', () => {
    it('should set environment when project is set', async () => {
      contextService.setProject('test_project');
      const result = await setEnvironment(contextService, { environment: 'prod' });

      expect(result.success).toBe(true);
      expect(result.context.environment).toBe('prod');
    });

    it('should return error when project is not set', async () => {
      const result = await setEnvironment(contextService, { environment: 'prod' });

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should return error when environment is not provided', async () => {
      contextService.setProject('test_project');
      const result = await setEnvironment(contextService, {});

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('setConnection', () => {
    it('should set connection when project and environment are set', async () => {
      contextService.setProject('test_project');
      contextService.setEnvironment('prod');
      const result = await setConnection(contextService, { connection: 'mysql_main' });

      expect(result.success).toBe(true);
      expect(result.context.connection).toBe('mysql_main');
    });

    it('should return error when prerequisites are not met', async () => {
      const result = await setConnection(contextService, { connection: 'mysql_main' });

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should return error when connection is not provided', async () => {
      contextService.setProject('test_project');
      contextService.setEnvironment('prod');
      const result = await setConnection(contextService, {});

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('useDatabase', () => {
    it('should set database when all prerequisites are met', async () => {
      contextService.setProject('test_project');
      contextService.setEnvironment('prod');
      contextService.setConnection('mysql_main');
      const result = await useDatabase(contextService, { database: 'test_db' });

      expect(result.success).toBe(true);
      expect(result.context.database).toBe('test_db');
    });

    it('should return error when prerequisites are not met', async () => {
      const result = await useDatabase(contextService, { database: 'test_db' });

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should return error when database is not provided', async () => {
      contextService.setProject('test_project');
      contextService.setEnvironment('prod');
      contextService.setConnection('mysql_main');
      const result = await useDatabase(contextService, {});

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });
});
