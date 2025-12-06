import { z } from 'zod';
import Decimal from 'decimal.js';

const SymbolSchema = z.object({
  symbol: z.string().regex(/^[A-Z0-9]+\/[A-Z0-9]+$/)
});

const OrderSchema = z.object({
  symbol: z.string(),
  side: z.enum(['buy', 'sell']),
  type: z.enum(['market', 'limit']),
  amount: z.number().positive(),
  price: z.number().positive().optional()
});

export function createTools(exchange, mode = 'demo') {
  const isDemoMode = mode === 'demo';

  return {
    get_balance: {
      description: 'Get account balance. Returns free, used, and total balance.',
      inputSchema: z.object({
        currency: z.string().optional()
      }),
      handler: async (input) => {
        const balance = await exchange.getBalance(input.currency);
        return { success: true, data: balance, mode };
      }
    },

    get_ticker: {
      description: 'Get current price for a trading pair (e.g., BTC/USDT)',
      inputSchema: SymbolSchema,
      handler: async (input) => {
        const ticker = await exchange.getTicker(input.symbol);
        return { success: true, data: ticker, mode };
      }
    },

    get_orderbook: {
      description: 'Get order book depth for a trading pair',
      inputSchema: z.object({
        symbol: z.string(),
        limit: z.number().min(1).max(100).optional()
      }),
      handler: async (input) => {
        const orderbook = await exchange.getOrderbook(input.symbol, input.limit || 20);
        return { success: true, data: orderbook, mode };
      }
    },

    get_ohlcv: {
      description: 'Get historical candlestick data (OHLCV)',
      inputSchema: z.object({
        symbol: z.string(),
        timeframe: z.enum(['1m', '5m', '15m', '1h', '4h', '1d']).optional(),
        limit: z.number().min(1).max(500).optional()
      }),
      handler: async (input) => {
        const ohlcv = await exchange.getOHLCV(
          input.symbol,
          input.timeframe || '1h',
          input.limit || 100
        );
        return { success: true, data: { symbol: input.symbol, candles: ohlcv }, mode };
      }
    },

    get_all_pairs: {
      description: 'Get all USDT trading pairs with volume and spread data',
      inputSchema: z.object({
        minVolumeUsdt: z.number().optional(),
        limit: z.number().min(1).max(200).optional()
      }),
      handler: async (input) => {
        const tickers = await exchange.getAllTickers('USDT');
        let filtered = tickers;

        if (input.minVolumeUsdt) {
          filtered = tickers.filter(t =>
            new Decimal(t.volume24h).gte(input.minVolumeUsdt)
          );
        }

        if (input.limit) {
          filtered = filtered.slice(0, input.limit);
        }

        return {
          success: true,
          data: { pairs: filtered, total: tickers.length, filtered: filtered.length },
          mode
        };
      }
    },

    get_spread: {
      description: 'Get bid-ask spread for a trading pair',
      inputSchema: SymbolSchema,
      handler: async (input) => {
        const ticker = await exchange.getTicker(input.symbol);
        const bid = new Decimal(ticker.bid);
        const ask = new Decimal(ticker.ask);
        const spread = ask.minus(bid);
        const spreadPercent = spread.div(bid).times(100);

        return {
          success: true,
          data: {
            symbol: input.symbol,
            bid: ticker.bid,
            ask: ticker.ask,
            spread: spread.toString(),
            spreadPercent: spreadPercent.toFixed(4)
          },
          mode
        };
      }
    },

    place_order: {
      description: 'Place a buy or sell order. In demo mode, orders are simulated.',
      inputSchema: OrderSchema,
      handler: async (input) => {
        if (isDemoMode) {
          return {
            success: true,
            data: {
              id: `demo_${Date.now()}`,
              symbol: input.symbol,
              side: input.side,
              type: input.type,
              amount: input.amount.toString(),
              price: input.price?.toString() || 'market',
              status: 'simulated'
            },
            mode,
            message: 'Order simulated in demo mode'
          };
        }

        const order = await exchange.placeOrder(input);
        return { success: true, data: order, mode };
      }
    },

    cancel_order: {
      description: 'Cancel an open order',
      inputSchema: z.object({
        orderId: z.string(),
        symbol: z.string()
      }),
      handler: async (input) => {
        if (isDemoMode) {
          return {
            success: true,
            data: { id: input.orderId, status: 'cancelled' },
            mode,
            message: 'Cancel simulated in demo mode'
          };
        }

        const result = await exchange.cancelOrder(input.orderId, input.symbol);
        return { success: true, data: result, mode };
      }
    },

    get_open_orders: {
      description: 'Get all open orders',
      inputSchema: z.object({
        symbol: z.string().optional()
      }),
      handler: async (input) => {
        const orders = await exchange.getOpenOrders(input.symbol);
        return { success: true, data: { orders, count: orders.length }, mode };
      }
    },

    get_mode: {
      description: 'Get current trading mode (demo/live)',
      inputSchema: z.object({}),
      handler: async () => {
        return {
          success: true,
          data: {
            mode,
            exchange: exchange.name,
            description: isDemoMode
              ? 'Demo mode - orders are simulated'
              : 'Live mode - orders are real'
          }
        };
      }
    }
  };
}
