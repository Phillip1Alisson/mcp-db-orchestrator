export class QueryExecutionError extends Error {
  constructor(message) {
    super(message);
    this.name = 'QueryExecutionError';
  }
}
