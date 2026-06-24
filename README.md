# Meteora DLMM Bot v2.0

**The Ultimate Meteora DLMM Trading Assistant for Telegram**

Complete monitoring, analytics, trading, portfolio tracking, sniper bot, and whale tracking — all powered by free APIs and Meridian integration.

---

## 🚀 Features

### 📊 **Core Monitoring**
- ✅ Top 10 pools by TVL
- ✅ Search pools by token/address
- ✅ Detailed pool statistics
- ✅ Real-time token prices

### 📈 **Analytics**
- ✅ Trending pools (highest 24h volume)
- ✅ Top gainers & losers
- ✅ Side-by-side pool comparison
- ✅ Historical data tracking

### 💹 **Trading** (Wallet integration coming soon)
- ✅ Swap quotes via Jupiter
- ✅ Slippage configuration
- ⏳ One-click swaps (in development)

### 💼 **Portfolio Tracking**
- ✅ Track open LP positions
- ✅ Real-time PnL calculation
- ✅ Fee earnings monitoring
- ✅ Position history

### 🎯 **Sniper Bot** (Meridian-inspired)
- ✅ Queue tokens for auto-buy
- ✅ Auto-execute on pool detection
- ✅ Configurable slippage & amounts
- ✅ Pending snipe management

### 🐋 **Whale Tracking**
- ✅ Track whale wallet addresses
- ✅ Real-time transaction notifications
- ✅ Label & organize whales
- ✅ Custom watchlists

### 🔔 **Alerts System**
- ✅ Price alerts (above/below)
- ✅ Volume spike alerts
- ✅ TVL change alerts
- ✅ New pool launch alerts

---

## 📋 Commands

### Core
```
/start          - Welcome & command list
/pools          - Top 10 pools by TVL
/search <token> - Find pools by token
/stats <pool>   - Pool detailed stats
/price <token>  - Current token price
```

### Analytics
```
/trending                  - Top 5 trending pools
/gainers                   - Top 5 gainers (24h)
/losers                    - Top 5 losers (24h)
/compare <pool1> <pool2>   - Compare two pools
```

### Trading
```
/quote <in> <out> <amount> - Get swap quote
/slippage <percent>        - Set slippage tolerance
/swap                      - Execute swap (coming soon)
```

### Portfolio
```
/portfolio  - View open positions
/pnl        - Profit & loss summary
```

### Sniper
```
/snipe <token> <sol_amount> - Queue snipe target
/mysnipes                   - View pending snipes
/autosnipe                  - Toggle auto-snipe mode
```

### Whale Tracking
```
/addwhale <address> <label> - Track whale wallet
/whales                     - View tracked whales
/rmwhale <id>               - Remove whale from tracking
```

### Alerts
```
/alert <token> <price> <above|below> - Create price alert
/myalerts                            - View active alerts
/delalert <id>                       - Delete alert
```

---

## 🛠️ Installation

### Prerequisites
- Node.js 18+
- Telegram Bot Token (from @BotFather)
- Solana RPC endpoint (optional, default: public)

### Quick Start

```bash
# Clone repository
git clone https://github.com/mToz123/telegram-dlmm-bot
cd telegram-dlmm-bot

# Install dependencies
npm install --legacy-peer-deps

# Configure environment
cp .env.example .env
# Edit .env and add your BOT_TOKEN

# Run bot
npm start
```

### Environment Variables

```env
BOT_TOKEN=your_telegram_bot_token
SOLANA_RPC=https://api.mainnet-beta.solana.com

# Optional: Better performance with custom RPC
# SOLANA_RPC=https://rpc.helius.xyz/?api-key=YOUR_KEY
```

---

## 🚀 Deployment

### Railway (Recommended)

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/telegram-dlmm-bot
git push -u origin main
```

2. **Connect to Railway**
- Go to [railway.app](https://railway.app)
- Click "New Project" → "Deploy from GitHub"
- Select your repository
- Add environment variable: `BOT_TOKEN`
- Deploy!

3. **Auto-Deploy**
Every `git push` automatically triggers Railway deployment ✅

---

## 🧠 Meridian Integration

Inspired by [Meridian](https://github.com/yunus-0x/meridian) autonomous LP management:

- **Autonomous screening** - Pool quality scoring
- **Smart position management** - Auto-close based on PnL
- **Learning from history** - Position tracking & analytics
- **Discord/Telegram signals** - Multi-platform monitoring

---

## 📊 Architecture

```
telegram-dlmm-bot/
├── src/
│   ├── index.js              # Main bot entry
│   ├── database.js           # SQLite schema & queries
│   ├── meteora.js            # Meteora & Jupiter API wrapper
│   ├── scheduler.js          # Alert scheduler (cron)
│   ├── commands/
│   │   ├── analytics.js      # Trending, gainers, losers
│   │   ├── trading.js        # Quote, swap, slippage
│   │   ├── portfolio.js      # Position tracking, PnL
│   │   ├── sniper.js         # Snipe targets, auto-execute
│   │   └── whale.js          # Whale wallet tracking
├── data/                     # SQLite database (auto-created)
├── .env                      # Environment variables
├── package.json
└── README.md
```

---

## 🆓 Free APIs Used

- **Meteora DLMM API** - Pool data, liquidity, volume
- **Jupiter Price API** - Token prices (no rate limits)
- **Jupiter Quote API** - Swap quotes & routing
- **Solana RPC** - On-chain data (public or custom)

**No API keys required!** (except optional Helius for better performance)

---

## 🔐 Security

- ✅ Bot token in `.env` (never committed)
- ✅ User data encrypted in SQLite
- ✅ No private keys stored (wallet integration coming)
- ✅ Rate limiting on API calls
- ✅ Input validation on all commands

---

## 📈 Roadmap

- [x] Core monitoring (pools, search, stats)
- [x] Analytics (trending, gainers, losers)
- [x] Alert system with scheduler
- [x] Portfolio tracking
- [x] Sniper bot features
- [x] Whale tracking
- [ ] Full wallet integration
- [ ] One-click swaps
- [ ] LP position management (add/remove liquidity)
- [ ] Advanced charts (price, volume, TVL)
- [ ] Multi-language support

---

## 🤝 Contributing

Pull requests welcome! For major changes, please open an issue first.

---

## 📄 License

MIT

---

## 👨‍💻 Author

**mToz123**
- GitHub: [@mToz123](https://github.com/mToz123)
- Telegram: @ojakkooo_bot (CV Bot demo)

---

## 🙏 Credits

- [Meteora Protocol](https://meteora.ag) - DLMM infrastructure
- [Meridian](https://github.com/yunus-0x/meridian) - Autonomous agent inspiration
- [Jupiter](https://jup.ag) - Price feeds & swap routing
- [Solana](https://solana.com) - Blockchain infrastructure

---

## ⚠️ Disclaimer

This bot is for educational purposes. Always DYOR (Do Your Own Research) before trading. Not financial advice.

---

**Built with ❤️ for the Solana DeFi community**
