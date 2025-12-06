# Trading MCP Server

MCP (Model Context Protocol) server for cryptocurrency trading with Claude Desktop. Connect to MEXC, Binance, Bybit, and other exchanges via CCXT.

## Features

- **10 Trading Tools** for Claude Desktop
- **Multi-Exchange Support** via CCXT
- **Demo Mode** for safe testing
- **Real-time Market Data** (tickers, orderbook, OHLCV)
- **Order Management** (place, cancel, list)

## Installation

```bash
npm install trading-mcp-server
```

## Quick Start

### 1. Create `.env` file

```env
EXCHANGE=mexc
MEXC_API_KEY=your_api_key
MEXC_SECRET=your_secret
TRADING_MODE=demo
MARKET_TYPE=spot
```

### 2. Add to Claude Desktop

Edit `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "trading": {
      "command": "npx",
      "args": ["trading-mcp-server"],
      "env": {
        "EXCHANGE": "mexc",
        "MEXC_API_KEY": "your_key",
        "MEXC_SECRET": "your_secret",
        "TRADING_MODE": "demo"
      }
    }
  }
}
```

### 3. Restart Claude Desktop

## Available Tools

| Tool | Description |
|------|-------------|
| `get_balance` | Get account balance |
| `get_ticker` | Get current price for a pair |
| `get_orderbook` | Get order book depth |
| `get_ohlcv` | Get historical candlesticks |
| `get_all_pairs` | Get all USDT pairs with volume |
| `get_spread` | Get bid-ask spread |
| `place_order` | Place buy/sell order |
| `cancel_order` | Cancel an order |
| `get_open_orders` | List open orders |
| `get_mode` | Get current trading mode |

## Example Prompts for Claude

```
"Show my balance"
"Get the current price of BTC/USDT"
"Show me the top 10 pairs by volume"
"What's the spread on ETH/USDT?"
"Place a $50 market buy for SOL/USDT"
```

## Trading Modes

| Mode | Description |
|------|-------------|
| `demo` | Orders are simulated (safe for testing) |
| `live` | Orders are real (use with caution) |

**Always start with `demo` mode!**

## Supported Exchanges

- MEXC
- Binance
- Bybit
- Bitget
- OKX
- And 100+ more via CCXT

## Programmatic Usage

```javascript
import { TradingMCPServer, ExchangeAdapter } from 'trading-mcp-server';

const server = new TradingMCPServer({
  exchange: 'mexc',
  apiKey: 'your_key',
  secret: 'your_secret',
  mode: 'demo',
  marketType: 'spot'
});

await server.run();
```

## Configuration

| Environment Variable | Description | Default |
|---------------------|-------------|---------|
| `EXCHANGE` | Exchange name | `mexc` |
| `MEXC_API_KEY` | API key | - |
| `MEXC_SECRET` | API secret | - |
| `TRADING_MODE` | `demo` or `live` | `demo` |
| `MARKET_TYPE` | `spot` or `swap` | `spot` |
| `LOG_LEVEL` | Log level | `info` |

## Security

- **Never share your API keys**
- Use API keys **without withdrawal permission**
- Start with `demo` mode
- Set conservative limits

## License

MIT
