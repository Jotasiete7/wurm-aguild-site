#!/usr/bin/env node
/**
 * Supabase Keep-Alive — Ecossistema Wurm Online (Jotasiete7)
 * Executa um SELECT real de 1 linha via PostgREST nos 2 bancos gratuitos ativos:
 *   1. wurm-guild (gzhvqprdrtudyokhgxlj)
 *   2. Wurm Online Historical Archive (grkqxztxxelebdflhnlv)
 * Registra cada execução em D:\Projetos\_Cofre-SQL\keepalive.log
 */

import { appendFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const LOG_FILE = join(__dirname, 'keepalive.log');

const TARGETS = [
  {
    name: 'wurm-guild',
    ref: 'gzhvqprdrtudyokhgxlj',
    siteUrl: 'https://wurm-aguild-site.pages.dev',
    table: 'badges',
    envKey: 'WURM_GUILD_ANON_KEY',
  },
  {
    name: 'Wurm Online Historical Archive',
    ref: 'grkqxztxxelebdflhnlv',
    siteUrl: 'https://wurm-online-historical-archive.pages.dev',
    table: 'raw_logs',
    envKey: 'HISTORICAL_ARCHIVE_ANON_KEY',
  },
];

function logLine(msg) {
  const line = `[${new Date().toISOString()}] ${msg}`;
  console.log(line);
  try {
    appendFileSync(LOG_FILE, line + '\n', 'utf8');
  } catch {
    //Em ambiente somente-leitura (ex: CI), apenas imprime no console
  }
}

function decodeJwtPayload(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const json = Buffer.from(parts[1], 'base64url').toString('utf8');
    return JSON.parse(json);
  } catch {
    return null;
  }
}

async function resolveAnonKey(target) {
  if (process.env[target.envKey]) {
    return process.env[target.envKey].trim();
  }

  const htmlRes = await fetch(target.siteUrl);
  if (!htmlRes.ok) {
    throw new Error(`Falha ao abrir ${target.siteUrl} (HTTP ${htmlRes.status})`);
  }
  const html = await htmlRes.text();
  const assetMatches = [...html.matchAll(/\/assets\/[^"'\s>]+\.js/g)].map((m) => m[0]);
  const jwtRegex = /eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+/g;

  for (const assetPath of assetMatches) {
    const bundleUrl = new URL(assetPath, target.siteUrl).toString();
    const jsRes = await fetch(bundleUrl);
    if (!jsRes.ok) continue;
    const jsText = await jsRes.text();
    const tokens = jsText.match(jwtRegex) || [];
    for (const token of tokens) {
      const payload = decodeJwtPayload(token);
      if (payload && payload.ref === target.ref && payload.role === 'anon') {
        return token;
      }
    }
  }

  throw new Error(`Anon key para ref=${target.ref} não encontrada em ${target.siteUrl}`);
}

async function pingTarget(target) {
  const started = Date.now();
  const anonKey = await resolveAnonKey(target);
  const queryUrl = `https://${target.ref}.supabase.co/rest/v1/${target.table}?select=id&limit=1`;

  const res = await fetch(queryUrl, {
    method: 'GET',
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      Accept: 'application/json',
    },
  });

  const body = await res.text();
  const elapsed = Date.now() - started;

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ao consultar ${queryUrl}: ${body.slice(0, 200)}`);
  }

  logLine(`OK | ${target.name} (${target.ref}) -> HTTP ${res.status} em ${elapsed}ms`);
}

async function main() {
  let failed = false;
  for (const target of TARGETS) {
    try {
      await pingTarget(target);
    } catch (err) {
      failed = true;
      logLine(`ERRO | ${target.name} (${target.ref}) -> ${err.message}`);
    }
  }
  if (failed) process.exit(1);
}

main();
