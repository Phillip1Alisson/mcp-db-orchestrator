import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { QueryValidator } from '@/domain/services/QueryValidator.js';

const mockPool = {
  getConnection: jest.fn(),
  end: jest.fn(),
};

const mockConnection = {
  query: jest.fn(),
  release: jest.fn(),
};

jest.unstable_mockModule('mysql2/promise', () => ({
  createPool: jest.fn().mockReturnValue(mockPool),
}));

const { MySQLDriver } = await import('@/infrastructure/drivers/MySQLDriver.js');
const { createPool } = await import('mysql2/promise');

describe('MySQLDriver', () => {
  let driver;
  let queryValidator;

  beforeEach(() => {
    queryValidator = new QueryValidator();
    mockConnection.query.mockClear();
    mockConnection.release.mockClear();
    mockPool.getConnection.mockResolvedValue(mockConnection);
    mockPool.end.mockResolvedValue();
  });

  describe('constructor', () => {
    it('should create pool with correct configuration', () => {
      const config = {
        host: 'localhost',
        port: 3306,
        user: 'test_user',
        password: 'test_pass',
      };

      driver = new MySQLDriver(config, queryValidator);
      expect(createPool).toHaveBeenCalledWith(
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
        port: 3306,
        user: 'test_user',
        password: 'test_pass',
      };
      driver = new MySQLDriver(config, queryValidator);
    });

    it('should list databases', async () => {
      const mockResults = [
        { db_name: 'app_db' },
        { db_name: 'test_db' },
      ];

      mockConnection.query.mockResolvedValue([mockResults]);

      const databases = await driver.listDatabases();

      expect(mockConnection.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT SCHEMA_NAME AS db_name'),
        []
      );
      expect(databases).toEqual(['app_db', 'test_db']);
    });

    it('should release connection after query', async () => {
      mockConnection.query.mockResolvedValue([[]]);
      await driver.listDatabases();
      expect(mockConnection.release).toHaveBeenCalled();
    });
  });

  describe('listTables', () => {
    beforeEach(() => {
      const config = {
        host: 'localhost',
        port: 3306,
        user: 'test_user',
        password: 'test_pass',
        database: 'test_db',
      };
      driver = new MySQLDriver(config, queryValidator);
    });

    it('should list tables for schema', async () => {
      const mockResults = [
        { TABLE_NAME: 'users' },
        { TABLE_NAME: 'posts' },
      ];

      mockConnection.query.mockResolvedValue([mockResults]);

      const tables = await driver.listTables('test_db');

      expect(mockConnection.query).toHaveBeenCalledWith(
        expect.stringContaining('TABLE_SCHEMA = ?'),
        ['test_db']
      );
      expect(tables).toEqual(['users', 'posts']);
    });
  });

  describe('describeTable', () => {
    beforeEach(() => {
      const config = {
        host: 'localhost',
        port: 3306,
        user: 'test_user',
        password: 'test_pass',
        database: 'test_db',
      };
      driver = new MySQLDriver(config, queryValidator);
    });

    it('should describe table structure', async () => {
      const mockResults = [
        {
          COLUMN_NAME: 'id',
          DATA_TYPE: 'int',
          IS_NULLABLE: 'NO',
          COLUMN_KEY: 'PRI',
          COLUMN_DEFAULT: null,
        },
        {
          COLUMN_NAME: 'name',
          DATA_TYPE: 'varchar',
          IS_NULLABLE: 'YES',
          COLUMN_KEY: '',
          COLUMN_DEFAULT: null,
        },
      ];

      mockConnection.query.mockResolvedValue([mockResults]);

      const description = await driver.describeTable('users', 'test_db');

      expect(description).toEqual({
        table: 'users',
        schema: 'test_db',
        columns: [
          {
            name: 'id',
            type: 'int',
            nullable: false,
            primaryKey: true,
            default: null,
          },
          {
            name: 'name',
            type: 'varchar',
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
        port: 3306,
        user: 'test_user',
        password: 'test_pass',
        database: 'test_db',
      };
      driver = new MySQLDriver(config, queryValidator);
    });

    it('should execute SELECT query', async () => {
      const mockResults = [{ id: 1, name: 'John' }];
      mockConnection.query.mockResolvedValue([mockResults]);

      const result = await driver.executeSelect('SELECT * FROM users');

      expect(mockConnection.query).toHaveBeenCalledWith('SELECT * FROM users', []);
      expect(result).toEqual(mockResults);
    });
  });

  describe('listViews', () => {
    beforeEach(() => {
      const config = {
        host: 'localhost',
        port: 3306,
        user: 'test_user',
        password: 'test_pass',
        database: 'test_db',
      };
      driver = new MySQLDriver(config, queryValidator);
    });

    it('should list views', async () => {
      const mockResults = [{ TABLE_NAME: 'user_view' }];
      mockConnection.query.mockResolvedValue([mockResults]);

      const views = await driver.listViews('test_db');

      expect(views).toEqual(['user_view']);
    });
  });

  describe('listProcedures', () => {
    beforeEach(() => {
      const config = {
        host: 'localhost',
        port: 3306,
        user: 'test_user',
        password: 'test_pass',
        database: 'test_db',
      };
      driver = new MySQLDriver(config, queryValidator);
    });

    it('should list stored procedures', async () => {
      const mockResults = [{ ROUTINE_NAME: 'get_user' }];
      mockConnection.query.mockResolvedValue([mockResults]);

      const procedures = await driver.listProcedures('test_db');

      expect(procedures).toEqual(['get_user']);
    });
  });

  describe('listFunctions', () => {
    beforeEach(() => {
      const config = {
        host: 'localhost',
        port: 3306,
        user: 'test_user',
        password: 'test_pass',
        database: 'test_db',
      };
      driver = new MySQLDriver(config, queryValidator);
    });

    it('should list functions', async () => {
      const mockResults = [{ ROUTINE_NAME: 'calculate_total' }];
      mockConnection.query.mockResolvedValue([mockResults]);

      const functions = await driver.listFunctions('test_db');

      expect(functions).toEqual(['calculate_total']);
    });
  });

  describe('listTriggers', () => {
    beforeEach(() => {
      const config = {
        host: 'localhost',
        port: 3306,
        user: 'test_user',
        password: 'test_pass',
        database: 'test_db',
      };
      driver = new MySQLDriver(config, queryValidator);
    });

    it('should list triggers', async () => {
      const mockResults = [{ TRIGGER_NAME: 'before_insert_user' }];
      mockConnection.query.mockResolvedValue([mockResults]);

      const triggers = await driver.listTriggers('test_db');

      expect(triggers).toEqual(['before_insert_user']);
    });
  });

  describe('close', () => {
    beforeEach(() => {
      const config = {
        host: 'localhost',
        port: 3306,
        user: 'test_user',
        password: 'test_pass',
      };
      driver = new MySQLDriver(config, queryValidator);
    });

    it('should close pool', async () => {
      await driver.close();
      expect(mockPool.end).toHaveBeenCalled();
    });
  });
});
