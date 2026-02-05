/**
 * Script de exemplo para consultar OS em um banco de produção.
 * Uso: node --loader ./src/loader.mjs scripts/query-ex-os.js
 * Requer: registry.yaml configurado e variáveis de senha no .env
 * Ajuste: projeto, ambiente, conexão e filtros (empresa, números de OS) conforme necessário.
 */
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '../.env') });

import { YamlRegistry } from '@/infrastructure/registry/YamlRegistry.js';
import { RegistryService } from '@/domain/services/RegistryService.js';
import { ContextService } from '@/domain/services/ContextService.js';
import { QueryValidator } from '@/domain/services/QueryValidator.js';
import { DriverFactory } from '@/factories/DriverFactory.js';
import * as ContextTools from '@/application/tools/ContextTools.js';
import * as DiscoveryTools from '@/application/tools/DiscoveryTools.js';
import * as DataTools from '@/application/tools/DataTools.js';

const REGISTRY_PATH = process.env.REGISTRY_PATH || join(__dirname, '../registry.yaml');

const yamlRegistry = new YamlRegistry();
yamlRegistry.load(REGISTRY_PATH);

const registryService = new RegistryService(yamlRegistry);
const contextService = new ContextService();
const queryValidator = new QueryValidator();
const driverFactory = new DriverFactory(queryValidator);
const driverCache = new Map();

async function run() {
  console.log('=== Exemplo: Consulta OS 101 a 104 (empresa 1) ===\n');

  // 1. Contexto: ajuste projeto, ambiente e conexão conforme seu registry.yaml
  const PROJECT = process.env.MCP_PROJECT || 'example_erp';
  const ENV = process.env.MCP_ENVIRONMENT || 'externo_prod';
  const CONN = process.env.MCP_CONNECTION || 'mysql_main';

  await ContextTools.setProject(contextService, { project: PROJECT });
  await ContextTools.setEnvironment(contextService, { environment: ENV });
  await ContextTools.setConnection(contextService, { connection: CONN });

  // 2. Listar databases
  let r = await DiscoveryTools.listDatabases(
    registryService,
    contextService,
    driverFactory,
    driverCache,
    {}
  );
  if (!r.success) {
    console.error('Erro ao listar databases:', r.error);
    process.exit(1);
  }
  const databases = r.databases;
  console.log('Databases disponíveis:', databases.join(', '));

  // Usar database "ordens" (ordem de serviço)
  const db = databases.includes('ordens') ? 'ordens' : databases[0];
  await ContextTools.useDatabase(contextService, { database: db });
  console.log('Database em uso:', db, '\n');

  // 3. Listar tabelas para achar a tabela de OS
  r = await DiscoveryTools.listTables(
    registryService,
    contextService,
    driverFactory,
    driverCache,
    {}
  );
  if (!r.success) {
    console.error('Erro ao listar tabelas:', r.error);
    process.exit(1);
  }
  const tables = r.tables;
  const osTableCandidates = tables.filter(
    (t) =>
      t.toLowerCase() === 'os' ||
      t.toLowerCase() === 'ordens' ||
      t.toLowerCase().includes('ordem') ||
      t.toLowerCase().includes('servico')
  );
  console.log('Tabelas candidatas a OS:', osTableCandidates.length ? osTableCandidates : tables.slice(0, 20));

  // Tabela principal de ordem de serviço: "ordens" no database ordens
  let tableName = osTableCandidates.find((t) => t.toLowerCase() === 'ordens') || osTableCandidates[0] || 'ordens';

  // 4. Descrever tabela para descobrir colunas (empresa, numero, status)
  r = await DiscoveryTools.describeTable(
    registryService,
    contextService,
    driverFactory,
    driverCache,
    { table: tableName }
  );
  if (!r.success) {
    // Tentar outras candidatas
    for (const t of osTableCandidates.length ? osTableCandidates : tables) {
      r = await DiscoveryTools.describeTable(
        registryService,
        contextService,
        driverFactory,
        driverCache,
        { table: t }
      );
      if (r.success) {
        tableName = t;
        break;
      }
    }
  }
  if (!r.success) {
    console.error('Erro ao descrever tabela:', r.error);
    process.exit(1);
  }

  const columns = r.description?.columns?.map((c) => c.name) || [];
  const colEmpresa = columns.find(
    (c) =>
      c.toLowerCase().includes('empresa') || c === 'id_empresa' || c === 'empresa_id'
  );
  // id_interno = número da OS por empresa (ex.: OS 147); id = PK global
  const colNumero =
    columns.find((c) => c.toLowerCase() === 'id_interno') ||
    columns.find(
      (c) =>
        c.toLowerCase() === 'numero' ||
        c.toLowerCase() === 'numero_os' ||
        c === 'id'
    ) ||
    columns[0];
  const colStatus = columns.find(
    (c) =>
      c.toLowerCase().includes('status') ||
      c.toLowerCase().includes('situacao') ||
      c.toLowerCase().includes('estado')
  );

  console.log('Tabela usada:', tableName);
  console.log('Colunas encontradas:', columns.join(', '));
  console.log('Coluna empresa:', colEmpresa || '(não encontrada)');
  console.log('Coluna numero/os:', colNumero);
  console.log('Coluna status:', colStatus || '(não encontrada)\n');

  if (!colEmpresa) {
    console.log('Tentando SELECT * com filtro por colunas numéricas comuns...');
  }

  // 5. SELECT: ajuste empresa e números de OS conforme necessidade
  const EMPRESA_ID = process.env.MCP_EMPRESA_ID || 1;
  const OS_NUMBERS = (process.env.MCP_OS_NUMBERS || '101,102,103,104').split(',').map(Number);
  const whereParts = [];
  if (colEmpresa) whereParts.push(`\`${colEmpresa}\` = ${EMPRESA_ID}`);
  whereParts.push(`\`${colNumero}\` IN (${OS_NUMBERS.join(', ')})`);
  const where = whereParts.join(' AND ');

  const fields = [colNumero, colEmpresa, colStatus, 'id'].filter(Boolean);
  const uniqueFields = [...new Set([...fields, ...columns.slice(0, 10)])];

  r = await DataTools.select(
    registryService,
    contextService,
    driverFactory,
    driverCache,
    {
      table: tableName,
      fields: uniqueFields.length ? uniqueFields : ['*'],
      where,
      limit: 20,
    }
  );

  if (!r.success) {
    console.error('Erro na consulta:', r.error);
    process.exit(1);
  }

  const rows = r.data || [];
  console.log(`=== Resultado: OS ${OS_NUMBERS.join(', ')} (empresa ${EMPRESA_ID}) ===\n`);

  if (rows.length === 0) {
    console.log(`Nenhuma OS encontrada com esses números para a empresa ${EMPRESA_ID}.`);
    process.exit(0);
  }

  // Buscar nomes dos status na tabela situacao (se existir)
  let situacaoMap = {};
  const situacaoIds = [...new Set(rows.map((row) => row[colStatus]).filter(Boolean))];
  if (situacaoIds.length > 0 && tables.includes('situacao')) {
    const sitRes = await DataTools.select(
      registryService,
      contextService,
      driverFactory,
      driverCache,
      {
        table: 'situacao',
        where: `id IN (${situacaoIds.join(', ')})`,
      }
    );
    if (sitRes.success && sitRes.data?.length) {
      const first = sitRes.data[0];
      const nameCol = Object.keys(first).find((k) => k !== 'id' && (k === 'nome' || k === 'descricao' || k === 'nome_situacao' || k === 'situacao'));
      sitRes.data.forEach((s) => {
        situacaoMap[s.id] = nameCol ? s[nameCol] : `Situação ${s.id}`;
      });
    }
  }

  const osNumbers = OS_NUMBERS;
  for (const num of osNumbers) {
    const row = rows.find((r) => {
      const n = r[colNumero] ?? r.id_interno ?? r.numero ?? r.id;
      return Number(n) === num;
    });
    if (row) {
      const statusId = colStatus ? row[colStatus] : null;
      const statusLabel = situacaoMap[statusId] || (statusId != null ? `id_situacao ${statusId}` : '-');
      console.log(`OS ${num}: ENCONTRADA — Status: ${statusLabel}`);
    } else {
      console.log(`OS ${num}: NÃO ENCONTRADA`);
    }
  }

  console.log('\n--- Resumo ---');
  console.table(
    rows.map((row) => ({
      OS: row[colNumero],
      id_empresa: row[colEmpresa],
      status_id: row[colStatus],
      status: situacaoMap[row[colStatus]] || row[colStatus],
    }))
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
