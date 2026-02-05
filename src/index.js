import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { YamlRegistry } from '@/infrastructure/registry/YamlRegistry.js';
import { RegistryService } from '@/domain/services/RegistryService.js';
import { ContextService } from '@/domain/services/ContextService.js';
import { QueryValidator } from '@/domain/services/QueryValidator.js';
import { DriverFactory } from '@/factories/DriverFactory.js';
import * as ContextTools from '@/application/tools/ContextTools.js';
import * as DiscoveryTools from '@/application/tools/DiscoveryTools.js';
import * as DataTools from '@/application/tools/DataTools.js';
import * as SqlGeneratorTools from '@/application/tools/SqlGeneratorTools.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env file from project root
dotenv.config({ path: join(__dirname, '../.env') });

const REGISTRY_PATH = process.env.REGISTRY_PATH || join(__dirname, '../registry.yaml');

const server = new Server(
  {
    name: 'mcp-db-orchestrator',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

const yamlRegistry = new YamlRegistry();
yamlRegistry.load(REGISTRY_PATH);

const registryService = new RegistryService(yamlRegistry);
const contextService = new ContextService();
const queryValidator = new QueryValidator();
const driverFactory = new DriverFactory(queryValidator);
const driverCache = new Map();

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'set_project',
        description: 'Set the active project in context',
        inputSchema: {
          type: 'object',
          properties: {
            project: {
              type: 'string',
              description: 'Project name',
            },
          },
          required: ['project'],
        },
      },
      {
        name: 'set_environment',
        description: 'Set the active environment in context',
        inputSchema: {
          type: 'object',
          properties: {
            environment: {
              type: 'string',
              description: 'Environment name',
            },
          },
          required: ['environment'],
        },
      },
      {
        name: 'set_connection',
        description: 'Set the active connection in context',
        inputSchema: {
          type: 'object',
          properties: {
            connection: {
              type: 'string',
              description: 'Connection name',
            },
          },
          required: ['connection'],
        },
      },
      {
        name: 'use_database',
        description: 'Set the active database in context',
        inputSchema: {
          type: 'object',
          properties: {
            database: {
              type: 'string',
              description: 'Database name',
            },
          },
          required: ['database'],
        },
      },
      {
        name: 'list_projects',
        description: 'List all available projects',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'list_environments',
        description: 'List environments for the active project',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'list_connections',
        description: 'List connections for the active environment',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'list_databases',
        description: 'List databases for the active connection',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'list_tables',
        description: 'List tables in the active database',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'describe_table',
        description: 'Describe the structure of a table',
        inputSchema: {
          type: 'object',
          properties: {
            table: {
              type: 'string',
              description: 'Table name',
            },
          },
          required: ['table'],
        },
      },
      {
        name: 'list_views',
        description: 'List views in the active database',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'list_procedures',
        description: 'List stored procedures in the active database',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'list_functions',
        description: 'List functions in the active database',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'list_triggers',
        description: 'List triggers in the active database',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'select',
        description: 'Execute a SELECT query on a table',
        inputSchema: {
          type: 'object',
          properties: {
            table: {
              type: 'string',
              description: 'Table name',
            },
            fields: {
              type: 'array',
              items: { type: 'string' },
              description: 'Fields to select (optional, defaults to *)',
            },
            where: {
              type: 'string',
              description: 'WHERE clause (optional)',
            },
            groupBy: {
              type: 'string',
              description: 'GROUP BY clause (optional)',
            },
            limit: {
              type: 'number',
              description: 'Limit number of results (optional)',
            },
          },
          required: ['table'],
        },
      },
      {
        name: 'join',
        description: 'Execute a JOIN query between tables',
        inputSchema: {
          type: 'object',
          properties: {
            tables: {
              type: 'array',
              items: { type: 'string' },
              description: 'Table names to join',
            },
            on: {
              type: 'string',
              description: 'ON condition for JOIN',
            },
            fields: {
              type: 'array',
              items: { type: 'string' },
              description: 'Fields to select (optional, defaults to *)',
            },
            where: {
              type: 'string',
              description: 'WHERE clause (optional)',
            },
            groupBy: {
              type: 'string',
              description: 'GROUP BY clause (optional)',
            },
            limit: {
              type: 'number',
              description: 'Limit number of results (optional)',
            },
          },
          required: ['tables', 'on'],
        },
      },
      {
        name: 'generate_insert',
        description: 'Generate INSERT SQL statement (does not execute)',
        inputSchema: {
          type: 'object',
          properties: {
            table: {
              type: 'string',
              description: 'Table name',
            },
            rows: {
              type: 'array',
              items: { type: 'object' },
              description: 'Array of row objects to insert',
            },
          },
          required: ['table', 'rows'],
        },
      },
      {
        name: 'generate_update',
        description: 'Generate UPDATE SQL statement (does not execute)',
        inputSchema: {
          type: 'object',
          properties: {
            table: {
              type: 'string',
              description: 'Table name',
            },
            values: {
              type: 'object',
              description: 'Object with field:value pairs to update',
            },
            where: {
              type: 'string',
              description: 'WHERE condition',
            },
          },
          required: ['table', 'values', 'where'],
        },
      },
      {
        name: 'generate_delete',
        description: 'Generate DELETE SQL statement (does not execute)',
        inputSchema: {
          type: 'object',
          properties: {
            table: {
              type: 'string',
              description: 'Table name',
            },
            where: {
              type: 'string',
              description: 'WHERE condition',
            },
          },
          required: ['table', 'where'],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    let result;

    switch (name) {
      case 'set_project':
        result = await ContextTools.setProject(contextService, args);
        break;
      case 'set_environment':
        result = await ContextTools.setEnvironment(contextService, args);
        break;
      case 'set_connection':
        result = await ContextTools.setConnection(contextService, args);
        break;
      case 'use_database':
        result = await ContextTools.useDatabase(contextService, args);
        break;
      case 'list_projects':
        result = await DiscoveryTools.listProjects(registryService);
        break;
      case 'list_environments':
        result = await DiscoveryTools.listEnvironments(
          registryService,
          contextService,
          args
        );
        break;
      case 'list_connections':
        result = await DiscoveryTools.listConnections(
          registryService,
          contextService,
          args
        );
        break;
      case 'list_databases':
        result = await DiscoveryTools.listDatabases(
          registryService,
          contextService,
          driverFactory,
          driverCache,
          args
        );
        break;
      case 'list_tables':
        result = await DiscoveryTools.listTables(
          registryService,
          contextService,
          driverFactory,
          driverCache,
          args
        );
        break;
      case 'describe_table':
        result = await DiscoveryTools.describeTable(
          registryService,
          contextService,
          driverFactory,
          driverCache,
          args
        );
        break;
      case 'list_views':
        result = await DiscoveryTools.listViews(
          registryService,
          contextService,
          driverFactory,
          driverCache,
          args
        );
        break;
      case 'list_procedures':
        result = await DiscoveryTools.listProcedures(
          registryService,
          contextService,
          driverFactory,
          driverCache,
          args
        );
        break;
      case 'list_functions':
        result = await DiscoveryTools.listFunctions(
          registryService,
          contextService,
          driverFactory,
          driverCache,
          args
        );
        break;
      case 'list_triggers':
        result = await DiscoveryTools.listTriggers(
          registryService,
          contextService,
          driverFactory,
          driverCache,
          args
        );
        break;
      case 'select':
        result = await DataTools.select(
          registryService,
          contextService,
          driverFactory,
          driverCache,
          args
        );
        break;
      case 'join':
        result = await DataTools.join(
          registryService,
          contextService,
          driverFactory,
          driverCache,
          args
        );
        break;
      case 'generate_insert':
        result = await SqlGeneratorTools.generateInsert(contextService, args);
        break;
      case 'generate_update':
        result = await SqlGeneratorTools.generateUpdate(contextService, args);
        break;
      case 'generate_delete':
        result = await SqlGeneratorTools.generateDelete(contextService, args);
        break;
      default:
        return {
          content: [
            {
              type: 'text',
              text: `Unknown tool: ${name}`,
            },
          ],
          isError: true,
        };
    }

    if (result.success) {
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    } else {
      return {
        content: [
          {
            type: 'text',
            text: `Error: ${result.error}`,
          },
        ],
        isError: true,
      };
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Unexpected error: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('MCP DB Orchestrator server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
