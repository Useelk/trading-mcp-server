#!/usr/bin/env node

import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config();
dotenv.config({ path: join(__dirname, '../.env') });

process.env.MCP_MODE = 'true';

import { TradingMCPServer } from './server.js';

const server = new TradingMCPServer({
  exchange: process.env.EXCHANGE || 'mexc',
  apiKey: process.env.MEXC_API_KEY || process.env.API_KEY,
  secret: process.env.MEXC_SECRET || process.env.API_SECRET,
  mode: process.env.TRADING_MODE || 'demo',
  marketType: process.env.MARKET_TYPE || 'spot'
});

server.run().catch(error => {
  console.error('Fatal error:', error.message);
  process.exit(1);
});
