export class ContextValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ContextValidationError';
  }
}
