import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { QueryValidator } from '@/domain/services/QueryValidator.js';

const mockPool = {
  connect: jest.fn(),
  end: jest.fn(),
};

const mockClient = {
  query: jest.fn(),
  release: jest.fn(),
};

jest.unstable_mockModule('pg', () => ({
  Pool: jest.fn().mockImplementation(() => mockPool),
}));

const { PostgreSQLDriver } = await import('@/infrastructure/drivers/PostgreSQLDriver.js');
const { Pool } = await import('pg');

describe('PostgreSQLDriver', () => {
  let driver;
  let queryValidator;

  beforeEach(() => {
    queryValidator = new QueryValidator();
    mockClient.query.mockClear();
    mockClient.release.mockClear();
    mockPool.connect.mockResolvedValue(mockClient);
    mockPool.end.mockResolvedValue();
  });

  describe('constructor', () => {
    it('should create pool with correct configuration', () => {
      const config = {
        host: 'localhost',
        port: 5432,
        user: 'test_user',
        password: 'test_pass',
      };

      driver = new PostgreSQLDriver(config, queryValidator);
      expect(Pool).toHaveBeenCalledWith(
        expect.objectContaining({
          host: config.host,
          port: config.port,
          user: config.user,
          password: config.password,
        })
      );
    });
  });

  describe('listDatabases', () => {
    beforeEach(() => {
      const config = {
        host: 'localhost',
        port: 5432,
        user: 'test_user',
        password: 'test_pass',
      };
      driver = new PostgreSQLDriver(config, queryValidator);
    });

    it('should list databases', async () => {
      const mockResults = {
        rows: [
          { datname: 'postgres' },
          { datname: 'test_db' },
        ],
      };

      mockClient.query.mockResolvedValue(mockResults);

      const databases = await driver.listDatabases();

      expect(mockClient.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT datname'),
        []
      );
      expect(databases).toEqual(['postgres', 'test_db']);
    });

    it('should release client after query', async () => {
      mockClient.query.mockResolvedValue({ rows: [] });
      await driver.listDatabases();
      expect(mockClient.release).toHaveBeenCalled();
    });
  });

  describe('listTables', () => {
    beforeEach(() => {
      const config = {
        host: 'localhost',
        port: 5432,
        user: 'test_user',
        password: 'test_pass',
        database: 'test_db',
      };
      driver = new PostgreSQLDriver(config, queryValidator);
    });

    it('should list tables for schema', async () => {
      const mockResults = {
        rows: [
          { tablename: 'users' },
          { tablename: 'posts' },
        ],
      };

      mockClient.query.mockResolvedValue(mockResults);

      const tables = await driver.listTables('public');

      expect(mockClient.query).toHaveBeenCalledWith(
        expect.stringContaining('schemaname = $1'),
        ['public']
      );
      expect(tables).toEqual(['users', 'posts']);
    });
  });

  describe('describeTable', () => {
    beforeEach(() => {
      const config = {
        host: 'localhost',
        port: 5432,
        user: 'test_user',
        password: 'test_pass',
        database: 'test_db',
      };
      driver = new PostgreSQLDriver(config, queryValidator);
    });

    it('should describe table structure', async () => {
      const mockResults = {
        rows: [
          {
            column_name: 'id',
            data_type: 'integer',
            is_nullable: 'NO',
            column_default: null,
          },
          {
            column_name: 'name',
            data_type: 'character varying',
            is_nullable: 'YES',
            column_default: null,
          },
        ],
      };

      mockClient.query.mockResolvedValue(mockResults);

      const description = await driver.describeTable('users', 'public');

      expect(description).toEqual({
        table: 'users',
        schema: 'public',
        columns: [
          {
            name: 'id',
            type: 'integer',
            nullable: false,
            primaryKey: false,
            default: null,
          },
          {
            name: 'name',
            type: 'character varying',
            nullable: true,
            primaryKey: false,
            default: null,
          },
        ],
      });
    });
  });

  describe('executeSelect', () => {
    beforeEach(() => {
      const config = {
        host: 'localhost',
        port: 5432,
        user: 'test_user',
        password: 'test_pass',
        database: 'test_db',
      };
      driver = new PostgreSQLDriver(config, queryValidator);
    });

    it('should execute SELECT query', async () => {
      const mockResults = {
        rows: [{ id: 1, name: 'John' }],
      };

      mockClient.query.mockResolvedValue(mockResults);

      const result = await driver.executeSelect('SELECT * FROM users');

      expect(mockClient.query).toHaveBeenCalledWith('SELECT * FROM users', []);
      expect(result).toEqual(mockResults.rows);
    });
  });

  describe('listViews', () => {
    beforeEach(() => {
      const config = {
        host: 'localhost',
        port: 5432,
        user: 'test_user',
        password: 'test_pass',
        database: 'test_db',
      };
      driver = new PostgreSQLDriver(config, queryValidator);
    });

    it('should list views', async () => {
      const mockResults = {
        rows: [{ viewname: 'user_view' }],
      };

      mockClient.query.mockResolvedValue(mockResults);

      const views = await driver.listViews('public');

      expect(views).toEqual(['user_view']);
    });
  });

  describe('listProcedures', () => {
    beforeEach(() => {
      const config = {
        host: 'localhost',
        port: 5432,
        user: 'test_user',
        password: 'test_pass',
        database: 'test_db',
      };
      driver = new PostgreSQLDriver(config, queryValidator);
    });

    it('should list stored procedures', async () => {
      const mockResults = {
        rows: [{ proname: 'get_user' }],
      };

      mockClient.query.mockResolvedValue(mockResults);

      const procedures = await driver.listProcedures('public');

      expect(procedures).toEqual(['get_user']);
    });
  });

  describe('listFunctions', () => {
    beforeEach(() => {
      const config = {
        host: 'localhost',
        port: 5432,
        user: 'test_user',
        password: 'test_pass',
        database: 'test_db',
      };
      driver = new PostgreSQLDriver(config, queryValidator);
    });

    it('should list functions', async () => {
      const mockResults = {
        rows: [{ proname: 'calculate_total' }],
      };

      mockClient.query.mockResolvedValue(mockResults);

      const functions = await driver.listFunctions('public');

      expect(functions).toEqual(['calculate_total']);
    });
  });

  describe('listTriggers', () => {
    beforeEach(() => {
      const config = {
        host: 'localhost',
        port: 5432,
        user: 'test_user',
        password: 'test_pass',
        database: 'test_db',
      };
      driver = new PostgreSQLDriver(config, queryValidator);
    });

    it('should list triggers', async () => {
      const mockResults = {
        rows: [{ trigger_name: 'before_insert_user' }],
      };

      mockClient.query.mockResolvedValue(mockResults);

      const triggers = await driver.listTriggers('public');

      expect(triggers).toEqual(['before_insert_user']);
    });
  });

  describe('close', () => {
    beforeEach(() => {
      const config = {
        host: 'localhost',
        port: 5432,
        user: 'test_user',
        password: 'test_pass',
      };
      driver = new PostgreSQLDriver(config, queryValidator);
    });

    it('should close pool', async () => {
      await driver.close();
      expect(mockPool.end).toHaveBeenCalled();
    });
  });
});
