import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { YamlRegistry } from '@/infrastructure/registry/YamlRegistry.js';
import { readFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

describe('YamlRegistry', () => {
  let registry;
  const fixturePath = join(__dirname, '../../../fixtures/registry.yaml');

  beforeEach(() => {
    process.env.ZR_MYSQL_PASS = 'test_mysql_password';
    process.env.ZR_PG_PASS = 'test_pg_password';
    process.env.ZR_MYSQL_PASS_DEV = 'test_mysql_password_dev';
  });

  afterEach(() => {
    delete process.env.ZR_MYSQL_PASS;
    delete process.env.ZR_PG_PASS;
    delete process.env.ZR_MYSQL_PASS_DEV;
  });

  describe('load', () => {
    it('should load registry from YAML file', () => {
      registry = new YamlRegistry();
      registry.load(fixturePath);

      const project = registry.getProject('zr_system');
      expect(project).toBeDefined();
      expect(project.description).toBe('ERP System');
    });

    it('should throw error if file does not exist', () => {
      registry = new YamlRegistry();
      expect(() => registry.load('/nonexistent/file.yaml')).toThrow();
    });

    it('should throw error if YAML is invalid', () => {
      registry = new YamlRegistry();
      expect(() => registry.load(__filename)).toThrow();
    });

    it('should throw error if password environment variable is missing', () => {
      // Delete the password env var
      delete process.env.ZR_MYSQL_PASS;
      
      registry = new YamlRegistry();
      expect(() => registry.load(fixturePath)).toThrow(
        /Environment variable 'ZR_MYSQL_PASS' is not set/
      );
    });
  });

  describe('getProject', () => {
    beforeEach(() => {
      registry = new YamlRegistry();
      registry.load(fixturePath);
    });

    it('should return project configuration', () => {
      const project = registry.getProject('zr_system');
      expect(project).toBeDefined();
      expect(project.description).toBe('ERP System');
      expect(project.environments).toBeDefined();
    });

    it('should return null for non-existent project', () => {
      const project = registry.getProject('nonexistent');
      expect(project).toBeNull();
    });
  });

  describe('getConnection', () => {
    beforeEach(() => {
      registry = new YamlRegistry();
      registry.load(fixturePath);
    });

    it('should return connection configuration', () => {
      const connection = registry.getConnection(
        'zr_system',
        'externo_prod',
        'mysql_main'
      );

      expect(connection).toBeDefined();
      expect(connection.driver).toBe('mysql');
      expect(connection.host).toBe('prod.example.com');
      expect(connection.port).toBe(3306);
      expect(connection.user).toBe('zr_user');
    });

    it('should resolve env: password from environment variable', () => {
      const connection = registry.getConnection(
        'zr_system',
        'externo_prod',
        'mysql_main'
      );

      expect(connection.password).toBe('test_mysql_password');
    });

    it('should resolve different env variables for different connections', () => {
      const mysqlConnection = registry.getConnection(
        'zr_system',
        'externo_prod',
        'mysql_main'
      );
      const pgConnection = registry.getConnection(
        'zr_system',
        'externo_prod',
        'postgres_bi'
      );

      expect(mysqlConnection.password).toBe('test_mysql_password');
      expect(pgConnection.password).toBe('test_pg_password');
    });

    it('should return null for non-existent project', () => {
      const connection = registry.getConnection(
        'nonexistent',
        'externo_prod',
        'mysql_main'
      );
      expect(connection).toBeNull();
    });

    it('should return null for non-existent environment', () => {
      const connection = registry.getConnection(
        'zr_system',
        'nonexistent',
        'mysql_main'
      );
      expect(connection).toBeNull();
    });

    it('should return null for non-existent connection', () => {
      const connection = registry.getConnection(
        'zr_system',
        'externo_prod',
        'nonexistent'
      );
      expect(connection).toBeNull();
    });
  });

  describe('listProjects', () => {
    beforeEach(() => {
      registry = new YamlRegistry();
      registry.load(fixturePath);
    });

    it('should return list of project names', () => {
      const projects = registry.listProjects();
      expect(projects).toContain('zr_system');
    });
  });

  describe('listEnvironments', () => {
    beforeEach(() => {
      registry = new YamlRegistry();
      registry.load(fixturePath);
    });

    it('should return list of environment names for project', () => {
      const environments = registry.listEnvironments('zr_system');
      expect(environments).toContain('externo_prod');
      expect(environments).toContain('externo_dev');
    });

    it('should return empty array for non-existent project', () => {
      const environments = registry.listEnvironments('nonexistent');
      expect(environments).toEqual([]);
    });
  });

  describe('listConnections', () => {
    beforeEach(() => {
      registry = new YamlRegistry();
      registry.load(fixturePath);
    });

    it('should return list of connection names for environment', () => {
      const connections = registry.listConnections('zr_system', 'externo_prod');
      expect(connections).toContain('mysql_main');
      expect(connections).toContain('postgres_bi');
    });

    it('should return empty array for non-existent project', () => {
      const connections = registry.listConnections('nonexistent', 'externo_prod');
      expect(connections).toEqual([]);
    });

    it('should return empty array for non-existent environment', () => {
      const connections = registry.listConnections('zr_system', 'nonexistent');
      expect(connections).toEqual([]);
    });
  });
});
