import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import {
  generateInsert,
  generateUpdate,
  generateDelete,
} from '@/application/tools/SqlGeneratorTools.js';
import { ContextService } from '@/domain/services/ContextService.js';

describe('SqlGeneratorTools', () => {
  let contextService;

  beforeEach(() => {
    contextService = {
      getContext: jest.fn().mockReturnValue({
        project: 'project1',
        environment: 'prod',
        connection: 'mysql_main',
        database: 'test_db',
      }),
      validate: jest.fn().mockReturnValue(true),
    };
  });

  describe('generateInsert', () => {
    it('should generate INSERT for single row', async () => {
      const result = await generateInsert(contextService, {
        table: 'users',
        rows: [{ name: 'John', email: 'john@example.com' }],
      });

      expect(result.success).toBe(true);
      expect(result.sql).toContain('INSERT INTO users');
      expect(result.sql).toContain('name');
      expect(result.sql).toContain('email');
    });

    it('should generate INSERT for multiple rows', async () => {
      const result = await generateInsert(contextService, {
        table: 'users',
        rows: [
          { name: 'John', email: 'john@example.com' },
          { name: 'Jane', email: 'jane@example.com' },
        ],
      });

      expect(result.success).toBe(true);
      expect(result.sql).toContain('INSERT INTO users');
    });

    it('should escape string values', async () => {
      const result = await generateInsert(contextService, {
        table: 'users',
        rows: [{ name: "John's", email: 'john@example.com' }],
      });

      expect(result.success).toBe(true);
      expect(result.sql).not.toContain("John's");
    });

    it('should return error when table is not provided', async () => {
      const result = await generateInsert(contextService, {
        rows: [{ name: 'John' }],
      });

      expect(result.success).toBe(false);
    });

    it('should return error when rows are not provided', async () => {
      const result = await generateInsert(contextService, {
        table: 'users',
      });

      expect(result.success).toBe(false);
    });
  });

  describe('generateUpdate', () => {
    it('should generate UPDATE statement', async () => {
      const result = await generateUpdate(contextService, {
        table: 'users',
        values: { name: 'John', email: 'john@example.com' },
        where: 'id = 1',
      });

      expect(result.success).toBe(true);
      expect(result.sql).toContain('UPDATE users');
      expect(result.sql).toContain('SET');
      expect(result.sql).toContain('WHERE id = 1');
    });

    it('should escape string values', async () => {
      const result = await generateUpdate(contextService, {
        table: 'users',
        values: { name: "John's" },
        where: 'id = 1',
      });

      expect(result.success).toBe(true);
      expect(result.sql).not.toContain("John's");
    });

    it('should return error when table is not provided', async () => {
      const result = await generateUpdate(contextService, {
        values: { name: 'John' },
        where: 'id = 1',
      });

      expect(result.success).toBe(false);
    });

    it('should return error when values are not provided', async () => {
      const result = await generateUpdate(contextService, {
        table: 'users',
        where: 'id = 1',
      });

      expect(result.success).toBe(false);
    });

    it('should return error when where is not provided', async () => {
      const result = await generateUpdate(contextService, {
        table: 'users',
        values: { name: 'John' },
      });

      expect(result.success).toBe(false);
    });
  });

  describe('generateDelete', () => {
    it('should generate DELETE statement', async () => {
      const result = await generateDelete(contextService, {
        table: 'users',
        where: 'id = 1',
      });

      expect(result.success).toBe(true);
      expect(result.sql).toContain('DELETE FROM users');
      expect(result.sql).toContain('WHERE id = 1');
    });

    it('should return error when table is not provided', async () => {
      const result = await generateDelete(contextService, {
        where: 'id = 1',
      });

      expect(result.success).toBe(false);
    });

    it('should return error when where is not provided', async () => {
      const result = await generateDelete(contextService, {
        table: 'users',
      });

      expect(result.success).toBe(false);
    });
  });
});
