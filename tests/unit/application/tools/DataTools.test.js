import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { select, join } from '@/application/tools/DataTools.js';
import { ContextService } from '@/domain/services/ContextService.js';
import { DriverFactory } from '@/factories/DriverFactory.js';
import { RegistryService } from '@/domain/services/RegistryService.js';

describe('DataTools', () => {
  let contextService;
  let driverFactory;
  let registryService;
  let mockDriver;
  let driverCache;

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

    mockDriver = {
      executeSelect: jest.fn().mockResolvedValue([
        { id: 1, name: 'John' },
        { id: 2, name: 'Jane' },
      ]),
    };

    driverFactory = {
      create: jest.fn().mockReturnValue(mockDriver),
    };

    registryService = {
      getConnection: jest.fn().mockReturnValue({
        driver: 'mysql',
        host: 'localhost',
        port: 3306,
        user: 'test',
        password: 'test',
      }),
    };

    driverCache = new Map();
  });

  describe('select', () => {
    it('should execute SELECT query with all fields', async () => {
      const result = await select(
        registryService,
        contextService,
        driverFactory,
        driverCache,
        { table: 'users' }
      );

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(mockDriver.executeSelect).toHaveBeenCalledWith(
        'SELECT * FROM test_db.users'
      );
    });

    it('should execute SELECT query with specific fields', async () => {
      const result = await select(
        registryService,
        contextService,
        driverFactory,
        driverCache,
        { table: 'users', fields: ['id', 'name'] }
      );

      expect(result.success).toBe(true);
      expect(mockDriver.executeSelect).toHaveBeenCalledWith(
        'SELECT id, name FROM test_db.users'
      );
    });

    it('should execute SELECT query with WHERE clause', async () => {
      const result = await select(
        registryService,
        contextService,
        driverFactory,
        driverCache,
        { table: 'users', where: "id = 1" }
      );

      expect(result.success).toBe(true);
      expect(mockDriver.executeSelect).toHaveBeenCalledWith(
        'SELECT * FROM test_db.users WHERE id = 1'
      );
    });

    it('should execute SELECT query with LIMIT', async () => {
      const result = await select(
        registryService,
        contextService,
        driverFactory,
        driverCache,
        { table: 'users', limit: 10 }
      );

      expect(result.success).toBe(true);
      expect(mockDriver.executeSelect).toHaveBeenCalledWith(
        'SELECT * FROM test_db.users LIMIT 10'
      );
    });

    it('should execute SELECT query with all options', async () => {
      const result = await select(
        registryService,
        contextService,
        driverFactory,
        driverCache,
        {
          table: 'users',
          fields: ['id', 'name'],
          where: "id > 0",
          limit: 5,
        }
      );

      expect(result.success).toBe(true);
      expect(mockDriver.executeSelect).toHaveBeenCalledWith(
        'SELECT id, name FROM test_db.users WHERE id > 0 LIMIT 5'
      );
    });

    it('should return error when table is not provided', async () => {
      const result = await select(
        registryService,
        contextService,
        driverFactory,
        driverCache,
        {}
      );

      expect(result.success).toBe(false);
    });

    it('should return error when context is invalid', async () => {
      contextService.validate.mockImplementation(() => {
        throw new Error('Invalid context');
      });

      const result = await select(
        registryService,
        contextService,
        driverFactory,
        driverCache,
        { table: 'users' }
      );

      expect(result.success).toBe(false);
    });
  });

  describe('join', () => {
    it('should execute JOIN query', async () => {
      const result = await join(
        registryService,
        contextService,
        driverFactory,
        driverCache,
        {
          tables: ['users', 'posts'],
          on: 'users.id = posts.user_id',
        }
      );

      expect(result.success).toBe(true);
      expect(mockDriver.executeSelect).toHaveBeenCalled();
    });

    it('should execute JOIN query with WHERE clause', async () => {
      const result = await join(
        registryService,
        contextService,
        driverFactory,
        driverCache,
        {
          tables: ['users', 'posts'],
          on: 'users.id = posts.user_id',
          where: "users.id = 1",
        }
      );

      expect(result.success).toBe(true);
      expect(mockDriver.executeSelect).toHaveBeenCalled();
    });

    it('should execute JOIN query with LIMIT', async () => {
      const result = await join(
        registryService,
        contextService,
        driverFactory,
        driverCache,
        {
          tables: ['users', 'posts'],
          on: 'users.id = posts.user_id',
          limit: 10,
        }
      );

      expect(result.success).toBe(true);
      expect(mockDriver.executeSelect).toHaveBeenCalled();
    });

    it('should return error when tables are not provided', async () => {
      const result = await join(
        registryService,
        contextService,
        driverFactory,
        driverCache,
        { on: 'users.id = posts.user_id' }
      );

      expect(result.success).toBe(false);
    });

    it('should return error when on condition is not provided', async () => {
      const result = await join(
        registryService,
        contextService,
        driverFactory,
        driverCache,
        { tables: ['users', 'posts'] }
      );

      expect(result.success).toBe(false);
    });
  });
});
