export class IDatabaseDriver {
  async listDatabases() {
    throw new Error('listDatabases() must be implemented');
  }

  async listTables(schema) {
    throw new Error('listTables() must be implemented');
  }

  async describeTable(table, schema) {
    throw new Error('describeTable() must be implemented');
  }

  async executeSelect(query) {
    throw new Error('executeSelect() must be implemented');
  }

  async listViews(schema) {
    throw new Error('listViews() must be implemented');
  }

  async listProcedures(schema) {
    throw new Error('listProcedures() must be implemented');
  }

  async listFunctions(schema) {
    throw new Error('listFunctions() must be implemented');
  }

  async listTriggers(schema) {
    throw new Error('listTriggers() must be implemented');
  }

  async close() {
    throw new Error('close() must be implemented');
  }
}
