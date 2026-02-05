import { QueryExecutionError } from '@/domain/errors/QueryExecutionError.js';

const FORBIDDEN_KEYWORDS = [
  'INSERT',
  'UPDATE',
  'DELETE',
  'DROP',
  'TRUNCATE',
  'ALTER',
  'CREATE',
];

const FORBIDDEN_PATTERN = new RegExp(
  `\\b(${FORBIDDEN_KEYWORDS.join('|')})\\b`,
  'i'
);

export class QueryValidator {
  validateReadOnly(query) {
    if (!this.isReadOnly(query)) {
      throw new QueryExecutionError(
        `Query contains forbidden write operation. Only SELECT queries are allowed.`
      );
    }
  }

  isReadOnly(query) {
    if (!query || typeof query !== 'string') {
      return false;
    }

    const normalizedQuery = query.trim();
    if (normalizedQuery.length === 0) {
      return false;
    }

    return !FORBIDDEN_PATTERN.test(normalizedQuery);
  }
}
