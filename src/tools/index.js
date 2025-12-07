import { createAccountTools } from './account-tools.js';
import { createMarketTools } from './market-tools.js';
import { createOrderTools } from './order-tools.js';
import { createFuturesTools } from './futures-tools.js';
import { createTATools } from './ta-tools.js';
import { createScannerTools } from './scanner-tools.js';
import { createSystemTools } from './system-tools.js';

export function createTools(exchange, mode = 'demo') {
  return {
    ...createAccountTools(exchange, mode),
    ...createMarketTools(exchange, mode),
    ...createOrderTools(exchange, mode),
    ...createFuturesTools(exchange, mode),
    ...createTATools(exchange, mode),
    ...createScannerTools(exchange, mode),
    ...createSystemTools(exchange, mode)
  };
}
