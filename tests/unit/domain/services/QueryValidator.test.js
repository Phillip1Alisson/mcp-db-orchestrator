import { describe, it, expect, beforeEach } from '@jest/globals';
import { QueryValidator } from '@/domain/services/QueryValidator.js';
import { QueryExecutionError } from '@/domain/errors/QueryExecutionError.js';

describe('QueryValidator', () => {
  let validator;

  beforeEach(() => {
    validator = new QueryValidator();
  });

  describe('validateReadOnly', () => {
    it('should allow SELECT queries', () => {
      const query = 'SELECT * FROM users';
      expect(() => validator.validateReadOnly(query)).not.toThrow();
    });

    it('should allow SELECT with WHERE clause', () => {
      const query = 'SELECT id, name FROM users WHERE id = 1';
      expect(() => validator.validateReadOnly(query)).not.toThrow();
    });

    it('should allow SELECT with JOIN', () => {
      const query = 'SELECT u.id, p.title FROM users u JOIN posts p ON u.id = p.user_id';
      expect(() => validator.validateReadOnly(query)).not.toThrow();
    });

    it('should allow SELECT with subqueries', () => {
      const query = 'SELECT * FROM users WHERE id IN (SELECT user_id FROM posts)';
      expect(() => validator.validateReadOnly(query)).not.toThrow();
    });

    it('should throw error for INSERT', () => {
      const query = 'INSERT INTO users (name) VALUES ("John")';
      expect(() => validator.validateReadOnly(query)).toThrow(QueryExecutionError);
    });

    it('should throw error for UPDATE', () => {
      const query = 'UPDATE users SET name = "John" WHERE id = 1';
      expect(() => validator.validateReadOnly(query)).toThrow(QueryExecutionError);
    });

    it('should throw error for DELETE', () => {
      const query = 'DELETE FROM users WHERE id = 1';
      expect(() => validator.validateReadOnly(query)).toThrow(QueryExecutionError);
    });

    it('should throw error for DROP', () => {
      const query = 'DROP TABLE users';
      expect(() => validator.validateReadOnly(query)).toThrow(QueryExecutionError);
    });

    it('should throw error for TRUNCATE', () => {
      const query = 'TRUNCATE TABLE users';
      expect(() => validator.validateReadOnly(query)).toThrow(QueryExecutionError);
    });

    it('should throw error for ALTER', () => {
      const query = 'ALTER TABLE users ADD COLUMN email VARCHAR(255)';
      expect(() => validator.validateReadOnly(query)).toThrow(QueryExecutionError);
    });

    it('should throw error for CREATE', () => {
      const query = 'CREATE TABLE users (id INT)';
      expect(() => validator.validateReadOnly(query)).toThrow(QueryExecutionError);
    });

    it('should be case insensitive', () => {
      const queries = [
        'insert into users values (1)',
        'UPDATE users SET name = "John"',
        'delete from users',
        'drop table users',
        'truncate table users',
        'alter table users add column email',
        'create table users (id int)',
      ];

      queries.forEach((query) => {
        expect(() => validator.validateReadOnly(query)).toThrow(QueryExecutionError);
      });
    });

    it('should handle queries with comments', () => {
      const query = '-- This is a comment\nINSERT INTO users VALUES (1)';
      expect(() => validator.validateReadOnly(query)).toThrow(QueryExecutionError);
    });

    it('should handle multi-line queries', () => {
      const query = `INSERT INTO users
        (name, email)
        VALUES
        ('John', 'john@example.com')`;
      expect(() => validator.validateReadOnly(query)).toThrow(QueryExecutionError);
    });

    it('should allow SELECT in multi-line format', () => {
      const query = `SELECT
        id,
        name
        FROM users
        WHERE id = 1`;
      expect(() => validator.validateReadOnly(query)).not.toThrow();
    });
  });

  describe('isReadOnly', () => {
    it('should return true for SELECT queries', () => {
      expect(validator.isReadOnly('SELECT * FROM users')).toBe(true);
    });

    it('should return false for INSERT queries', () => {
      expect(validator.isReadOnly('INSERT INTO users VALUES (1)')).toBe(false);
    });

    it('should return false for UPDATE queries', () => {
      expect(validator.isReadOnly('UPDATE users SET name = "John"')).toBe(false);
    });

    it('should return false for DELETE queries', () => {
      expect(validator.isReadOnly('DELETE FROM users')).toBe(false);
    });
  });
});
