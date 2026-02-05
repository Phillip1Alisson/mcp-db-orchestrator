import { Pool } from 'pg';
import { DatabaseDriver } from '@/infrastructure/drivers/DatabaseDriver.js';

export class PostgreSQLDriver extends DatabaseDriver {
  constructor(config, queryValidator) {
    const pool = new Pool({
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      database: config.database,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    super(pool, queryValidator);
  }

  async _executeQuery(query, params = []) {
    const client = await this.pool.connect();
    try {
      const result = await client.query(query, params);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async listDatabases() {
    const query = `SELECT datname 
      FROM pg_database 
      WHERE datistemplate = false 
      AND datname != 'postgres' 
      ORDER BY datname`;
    const results = await this._executeQuery(query);
    return results.map((row) => row.datname);
  }

  async listTables(schema) {
    const query = `SELECT tablename 
      FROM pg_tables 
      WHERE schemaname = $1 
      ORDER BY tablename`;
    const results = await this._executeQuery(query, [schema]);
    return results.map((row) => row.tablename);
  }

  async describeTable(table, schema) {
    const query = `SELECT 
        column_name,
        data_type,
        is_nullable,
        column_default
      FROM information_schema.columns 
      WHERE table_schema = $1 
      AND table_name = $2 
      ORDER BY ordinal_position`;
    const results = await this._executeQuery(query, [schema, table]);

    const primaryKeyQuery = `SELECT a.attname
      FROM pg_index i
      JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey)
      WHERE i.indrelid = $1::regclass
      AND i.indisprimary`;
    const pkResults = await this._executeQuery(primaryKeyQuery, [`${schema}.${table}`]);
    const primaryKeys = new Set(pkResults.map((row) => row.attname));

    return {
      table,
      schema,
      columns: results.map((row) => ({
        name: row.column_name,
        type: row.data_type,
        nullable: row.is_nullable === 'YES',
        primaryKey: primaryKeys.has(row.column_name),
        default: row.column_default,
      })),
    };
  }

  async listViews(schema) {
    const query = `SELECT viewname 
      FROM pg_views 
      WHERE schemaname = $1 
      ORDER BY viewname`;
    const results = await this._executeQuery(query, [schema]);
    return results.map((row) => row.viewname);
  }

  async listProcedures(schema) {
    const query = `SELECT proname 
      FROM pg_proc 
      JOIN pg_namespace ON pg_proc.pronamespace = pg_namespace.oid 
      WHERE pg_namespace.nspname = $1 
      AND pg_proc.prokind = 'p' 
      ORDER BY proname`;
    const results = await this._executeQuery(query, [schema]);
    return results.map((row) => row.proname);
  }

  async listFunctions(schema) {
    const query = `SELECT proname 
      FROM pg_proc 
      JOIN pg_namespace ON pg_proc.pronamespace = pg_namespace.oid 
      WHERE pg_namespace.nspname = $1 
      AND pg_proc.prokind = 'f' 
      ORDER BY proname`;
    const results = await this._executeQuery(query, [schema]);
    return results.map((row) => row.proname);
  }

  async listTriggers(schema) {
    const query = `SELECT trigger_name 
      FROM information_schema.triggers 
      WHERE trigger_schema = $1 
      ORDER BY trigger_name`;
    const results = await this._executeQuery(query, [schema]);
    return results.map((row) => row.trigger_name);
  }
}
