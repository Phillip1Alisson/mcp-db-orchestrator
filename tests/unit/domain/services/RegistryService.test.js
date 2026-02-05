import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { RegistryService } from '@/domain/services/RegistryService.js';
import { YamlRegistry } from '@/infrastructure/registry/YamlRegistry.js';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

describe('RegistryService', () => {
  let service;
  let registry;
  const fixturePath = join(__dirname, '../../../fixtures/registry.yaml');

  beforeEach(() => {
    process.env.ZR_MYSQL_PASS = 'test_mysql_password';
    process.env.ZR_PG_PASS = 'test_pg_password';
    process.env.ZR_MYSQL_PASS_DEV = 'test_mysql_password_dev';

    registry = new YamlRegistry();
    registry.load(fixturePath);
    service = new RegistryService(registry);
  });

  afterEach(() => {
    delete process.env.ZR_MYSQL_PASS;
    delete process.env.ZR_PG_PASS;
    delete process.env.ZR_MYSQL_PASS_DEV;
  });

  describe('getProject', () => {
    it('should return project configuration', () => {
      const project = service.getProject('zr_system');
      expect(project).toBeDefined();
      expect(project.description).toBe('ERP System');
    });

    it('should return null for non-existent project', () => {
      const project = service.getProject('nonexistent');
      expect(project).toBeNull();
    });
  });

  describe('getConnection', () => {
    it('should return connection configuration', () => {
      const connection = service.getConnection(
        'zr_system',
        'externo_prod',
        'mysql_main'
      );

      expect(connection).toBeDefined();
      expect(connection.driver).toBe('mysql');
      expect(connection.host).toBe('prod.example.com');
      expect(connection.password).toBe('test_mysql_password');
    });

    it('should return null for non-existent connection', () => {
      const connection = service.getConnection(
        'zr_system',
        'externo_prod',
        'nonexistent'
      );
      expect(connection).toBeNull();
    });
  });

  describe('listProjects', () => {
    it('should return list of project names', () => {
      const projects = service.listProjects();
      expect(projects).toContain('zr_system');
    });
  });

  describe('listEnvironments', () => {
    it('should return list of environment names', () => {
      const environments = service.listEnvironments('zr_system');
      expect(environments).toContain('externo_prod');
      expect(environments).toContain('externo_dev');
    });
  });

  describe('listConnections', () => {
    it('should return list of connection names', () => {
      const connections = service.listConnections('zr_system', 'externo_prod');
      expect(connections).toContain('mysql_main');
      expect(connections).toContain('postgres_bi');
    });
  });

  describe('validateConnection', () => {
    it('should return true for valid connection', () => {
      const isValid = service.validateConnection(
        'zr_system',
        'externo_prod',
        'mysql_main'
      );
      expect(isValid).toBe(true);
    });

    it('should return false for invalid connection', () => {
      const isValid = service.validateConnection(
        'zr_system',
        'externo_prod',
        'nonexistent'
      );
      expect(isValid).toBe(false);
    });

    it('should validate required connection fields', () => {
      const connection = service.getConnection(
        'zr_system',
        'externo_prod',
        'mysql_main'
      );
      expect(connection.driver).toBeDefined();
      expect(connection.host).toBeDefined();
      expect(connection.port).toBeDefined();
      expect(connection.user).toBeDefined();
      expect(connection.password).toBeDefined();
    });
  });
});
