import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import {
  listProjects,
  listEnvironments,
  listConnections,
  listDatabases,
  listTables,
  describeTable,
  listViews,
  listProcedures,
  listFunctions,
  listTriggers,
} from '@/application/tools/DiscoveryTools.js';
import { RegistryService } from '@/domain/services/RegistryService.js';
import { ContextService } from '@/domain/services/ContextService.js';
import { DriverFactory } from '@/factories/DriverFactory.js';
import { QueryValidator } from '@/domain/services/QueryValidator.js';

describe('DiscoveryTools', () => {
  let registryService;
  let contextService;
  let driverFactory;
  let mockDriver;
  let driverCache;

  beforeEach(() => {
    registryService = {
      listProjects: jest.fn().mockReturnValue(['project1', 'project2']),
      listEnvironments: jest.fn().mockReturnValue(['prod', 'dev']),
      listConnections: jest.fn().mockReturnValue(['mysql_main', 'postgres_bi']),
      getConnection: jest.fn().mockReturnValue({
        driver: 'mysql',
        host: 'localhost',
        port: 3306,
        user: 'test',
        password: 'test',
      }),
    };

    contextService = {
      getContext: jest.fn().mockReturnValue({
        project: 'project1',
        environment: 'prod',
        connection: 'mysql_main',
        database: 'test_db',
        hasRequiredFields: jest.fn().mockReturnValue(true),
      }),
      validate: jest.fn().mockReturnValue(true),
    };

    mockDriver = {
      listDatabases: jest.fn().mockResolvedValue(['db1', 'db2']),
      listTables: jest.fn().mockResolvedValue(['users', 'posts']),
      describeTable: jest.fn().mockResolvedValue({
        table: 'users',
        schema: 'test_db',
        columns: [
          { name: 'id', type: 'int', nullable: false, primaryKey: true },
        ],
      }),
      listViews: jest.fn().mockResolvedValue(['user_view']),
      listProcedures: jest.fn().mockResolvedValue(['get_user']),
      listFunctions: jest.fn().mockResolvedValue(['calculate_total']),
      listTriggers: jest.fn().mockResolvedValue(['before_insert_user']),
    };

    driverFactory = {
      create: jest.fn().mockReturnValue(mockDriver),
    };

    driverCache = new Map();
  });

  describe('listProjects', () => {
    it('should return list of projects', async () => {
      const result = await listProjects(registryService);

      expect(result.success).toBe(true);
      expect(result.projects).toEqual(['project1', 'project2']);
    });
  });

  describe('listEnvironments', () => {
    it('should return list of environments', async () => {
      contextService.getContext.mockReturnValue({
        project: 'project1',
        hasProject: () => true,
      });

      const result = await listEnvironments(
        registryService,
        contextService,
        {}
      );

      expect(result.success).toBe(true);
      expect(result.environments).toEqual(['prod', 'dev']);
    });

    it('should return error when project is not set', async () => {
      contextService.getContext.mockReturnValue({
        project: null,
        hasProject: () => false,
      });

      const result = await listEnvironments(
        registryService,
        contextService,
        {}
      );

      expect(result.success).toBe(false);
    });
  });

  describe('listConnections', () => {
    it('should return list of connections', async () => {
      const result = await listConnections(
        registryService,
        contextService,
        {}
      );

      expect(result.success).toBe(true);
      expect(result.connections).toEqual(['mysql_main', 'postgres_bi']);
    });
  });

  describe('listDatabases', () => {
    it('should return list of databases', async () => {
      const result = await listDatabases(
        registryService,
        contextService,
        driverFactory,
        driverCache,
        {}
      );

      expect(result.success).toBe(true);
      expect(result.databases).toEqual(['db1', 'db2']);
    });
  });

  describe('listTables', () => {
    it('should return list of tables', async () => {
      const result = await listTables(
        registryService,
        contextService,
        driverFactory,
        driverCache,
        {}
      );

      expect(result.success).toBe(true);
      expect(result.tables).toEqual(['users', 'posts']);
    });
  });

  describe('describeTable', () => {
    it('should return table description', async () => {
      const result = await describeTable(
        registryService,
        contextService,
        driverFactory,
        driverCache,
        { table: 'users' }
      );

      expect(result.success).toBe(true);
      expect(result.description).toBeDefined();
      expect(result.description.table).toBe('users');
    });

    it('should return error when table is not provided', async () => {
      const result = await describeTable(
        registryService,
        contextService,
        driverFactory,
        driverCache,
        {}
      );

      expect(result.success).toBe(false);
    });
  });

  describe('listViews', () => {
    it('should return list of views', async () => {
      const result = await listViews(
        registryService,
        contextService,
        driverFactory,
        driverCache,
        {}
      );

      expect(result.success).toBe(true);
      expect(result.views).toEqual(['user_view']);
    });
  });

  describe('listProcedures', () => {
    it('should return list of procedures', async () => {
      const result = await listProcedures(
        registryService,
        contextService,
        driverFactory,
        driverCache,
        {}
      );

      expect(result.success).toBe(true);
      expect(result.procedures).toEqual(['get_user']);
    });
  });

  describe('listFunctions', () => {
    it('should return list of functions', async () => {
      const result = await listFunctions(
        registryService,
        contextService,
        driverFactory,
        driverCache,
        {}
      );

      expect(result.success).toBe(true);
      expect(result.functions).toEqual(['calculate_total']);
    });
  });

  describe('listTriggers', () => {
    it('should return list of triggers', async () => {
      const result = await listTriggers(
        registryService,
        contextService,
        driverFactory,
        driverCache,
        {}
      );

      expect(result.success).toBe(true);
      expect(result.triggers).toEqual(['before_insert_user']);
    });
  });
});
