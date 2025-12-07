import { z } from 'zod';
import { createSuccessResponse } from '../utils/helpers.js';

export function createSystemTools(exchange, mode) {
  const isDemoMode = mode === 'demo';

  return {
    get_mode: {
      description: 'Get current trading mode (demo/live)',
      inputSchema: z.object({}),
      handler: async () => {
        return createSuccessResponse({
          mode,
          exchange: exchange.name,
          description: isDemoMode
            ? 'Demo mode - orders are simulated'
            : 'Live mode - orders are real'
        }, mode);
      }
    }
  };
}
