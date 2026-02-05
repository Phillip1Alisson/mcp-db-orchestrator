import { createPool } from 'mysql2/promise';
import { DatabaseDriver } from '@/infrastructure/drivers/DatabaseDriver.js';

export class MySQLDriver extends DatabaseDriver {
  constructor(config, queryValidator) {
    const poolConfig = {
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    };
    
    // Only set database if explicitly provided in config
    if (config.database) {
      poolConfig.database = config.database;
    }
    
    const pool = createPool(poolConfig);

    super(pool, queryValidator);
  }

  async _executeQuery(query, params = []) {
    const connection = await this.pool.getConnection();
    try {
      const [results] = await connection.query(query, params);
      return results;
    } finally {
      connection.release();
    }
  }

  async listDatabases() {
    const query = `SELECT SCHEMA_NAME AS db_name FROM information_schema.SCHEMATA WHERE SCHEMA_NAME NOT IN ('information_schema', 'performance_schema', 'mysql', 'sys') ORDER BY SCHEMA_NAME`;
    const results = await this._executeQuery(query);
    return results.map((row) => row.db_name);
  }

  async listTables(schema) {
    const query = `SELECT TABLE_NAME 
      FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = ? 
      AND TABLE_TYPE = 'BASE TABLE' 
      ORDER BY TABLE_NAME`;
    const results = await this._executeQuery(query, [schema]);
    return results.map((row) => row.TABLE_NAME);
  }

  async describeTable(table, schema) {
    const query = `SELECT 
        COLUMN_NAME,
        DATA_TYPE,
        IS_NULLABLE,
        COLUMN_KEY,
        COLUMN_DEFAULT
      FROM information_schema.COLUMNS 
      WHERE TABLE_SCHEMA = ? 
      AND TABLE_NAME = ? 
      ORDER BY ORDINAL_POSITION`;
    const results = await this._executeQuery(query, [schema, table]);

    return {
      table,
      schema,
      columns: results.map((row) => ({
        name: row.COLUMN_NAME,
        type: row.DATA_TYPE,
        nullable: row.IS_NULLABLE === 'YES',
        primaryKey: row.COLUMN_KEY === 'PRI',
        default: row.COLUMN_DEFAULT,
      })),
    };
  }

  async listViews(schema) {
    const query = `SELECT TABLE_NAME 
      FROM information_schema.VIEWS 
      WHERE TABLE_SCHEMA = ? 
      ORDER BY TABLE_NAME`;
    const results = await this._executeQuery(query, [schema]);
    return results.map((row) => row.TABLE_NAME);
  }

  async listProcedures(schema) {
    const query = `SELECT ROUTINE_NAME 
      FROM information_schema.ROUTINES 
      WHERE ROUTINE_SCHEMA = ? 
      AND ROUTINE_TYPE = 'PROCEDURE' 
      ORDER BY ROUTINE_NAME`;
    const results = await this._executeQuery(query, [schema]);
    return results.map((row) => row.ROUTINE_NAME);
  }

  async listFunctions(schema) {
    const query = `SELECT ROUTINE_NAME 
      FROM information_schema.ROUTINES 
      WHERE ROUTINE_SCHEMA = ? 
      AND ROUTINE_TYPE = 'FUNCTION' 
      ORDER BY ROUTINE_NAME`;
    const results = await this._executeQuery(query, [schema]);
    return results.map((row) => row.ROUTINE_NAME);
  }

  async listTriggers(schema) {
    const query = `SELECT TRIGGER_NAME 
      FROM information_schema.TRIGGERS 
      WHERE TRIGGER_SCHEMA = ? 
      ORDER BY TRIGGER_NAME`;
    const results = await this._executeQuery(query, [schema]);
    return results.map((row) => row.TRIGGER_NAME);
  }
}
