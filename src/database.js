const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Ensure db directory exists
const dbDir = path.join(__dirname, '../data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(path.join(dbDir, 'dlmm.db'));

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    telegram_id INTEGER PRIMARY KEY,
    username TEXT,
    first_name TEXT,
    wallet_address TEXT,
    slippage REAL DEFAULT 0.5,
    auto_snipe INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS alerts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    telegram_id INTEGER NOT NULL,
    alert_type TEXT NOT NULL, -- 'price', 'volume', 'tvl', 'new_pool', 'whale'
    token_address TEXT,
    pool_address TEXT,
    target_value REAL,
    condition TEXT, -- 'above', 'below', 'change'
    threshold_percent REAL,
    triggered INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (telegram_id) REFERENCES users(telegram_id)
  );

  CREATE TABLE IF NOT EXISTS positions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    telegram_id INTEGER NOT NULL,
    pool_address TEXT NOT NULL,
    position_address TEXT NOT NULL,
    amount_x REAL,
    amount_y REAL,
    entry_price REAL,
    current_price REAL,
    pnl_usd REAL,
    pnl_percent REAL,
    fees_earned REAL,
    status TEXT DEFAULT 'open', -- 'open', 'closed'
    opened_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    closed_at DATETIME,
    FOREIGN KEY (telegram_id) REFERENCES users(telegram_id)
  );

  CREATE TABLE IF NOT EXISTS pool_cache (
    address TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS whale_wallets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    wallet_address TEXT UNIQUE NOT NULL,
    label TEXT,
    added_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS snipe_targets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    telegram_id INTEGER NOT NULL,
    token_address TEXT NOT NULL,
    pool_address TEXT,
    amount_sol REAL NOT NULL,
    max_slippage REAL DEFAULT 1.0,
    status TEXT DEFAULT 'pending', -- 'pending', 'executed', 'failed'
    executed_at DATETIME,
    tx_signature TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (telegram_id) REFERENCES users(telegram_id)
  );

  CREATE INDEX IF NOT EXISTS idx_alerts_telegram ON alerts(telegram_id);
  CREATE INDEX IF NOT EXISTS idx_alerts_triggered ON alerts(triggered);
  CREATE INDEX IF NOT EXISTS idx_positions_telegram ON positions(telegram_id);
  CREATE INDEX IF NOT EXISTS idx_positions_status ON positions(status);
  CREATE INDEX IF NOT EXISTS idx_snipe_status ON snipe_targets(status);
`);

// User functions
const getOrCreateUser = (telegramId, username, firstName) => {
  const user = db.prepare('SELECT * FROM users WHERE telegram_id = ?').get(telegramId);
  
  if (!user) {
    db.prepare('INSERT INTO users (telegram_id, username, first_name) VALUES (?, ?, ?)')
      .run(telegramId, username, firstName);
    return { telegram_id: telegramId, username, first_name: firstName, slippage: 0.5, auto_snipe: 0 };
  }
  
  return user;
};

const setUserWallet = (telegramId, walletAddress) => {
  return db.prepare('UPDATE users SET wallet_address = ? WHERE telegram_id = ?')
    .run(walletAddress, telegramId);
};

const setUserSlippage = (telegramId, slippage) => {
  return db.prepare('UPDATE users SET slippage = ? WHERE telegram_id = ?')
    .run(slippage, telegramId);
};

const toggleAutoSnipe = (telegramId) => {
  const user = db.prepare('SELECT auto_snipe FROM users WHERE telegram_id = ?').get(telegramId);
  const newValue = user.auto_snipe === 1 ? 0 : 1;
  db.prepare('UPDATE users SET auto_snipe = ? WHERE telegram_id = ?').run(newValue, telegramId);
  return newValue === 1;
};

// Alert functions
const createAlert = (telegramId, alertType, options = {}) => {
  const result = db.prepare(`
    INSERT INTO alerts (telegram_id, alert_type, token_address, pool_address, target_value, condition, threshold_percent)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    telegramId, 
    alertType, 
    options.tokenAddress || null,
    options.poolAddress || null,
    options.targetValue || null,
    options.condition || null,
    options.thresholdPercent || null
  );
  
  return result.lastInsertRowid;
};

const getUserAlerts = (telegramId) => {
  return db.prepare('SELECT * FROM alerts WHERE telegram_id = ? AND triggered = 0 ORDER BY created_at DESC')
    .all(telegramId);
};

const deleteAlert = (alertId, telegramId) => {
  return db.prepare('DELETE FROM alerts WHERE id = ? AND telegram_id = ?')
    .run(alertId, telegramId);
};

const getActiveAlerts = () => {
  return db.prepare('SELECT * FROM alerts WHERE triggered = 0').all();
};

const markAlertTriggered = (alertId) => {
  return db.prepare('UPDATE alerts SET triggered = 1 WHERE id = ?').run(alertId);
};

// Position functions
const createPosition = (telegramId, poolAddress, positionAddress, amountX, amountY, entryPrice) => {
  const result = db.prepare(`
    INSERT INTO positions (telegram_id, pool_address, position_address, amount_x, amount_y, entry_price)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(telegramId, poolAddress, positionAddress, amountX, amountY, entryPrice);
  
  return result.lastInsertRowid;
};

const getUserPositions = (telegramId, status = 'open') => {
  return db.prepare('SELECT * FROM positions WHERE telegram_id = ? AND status = ? ORDER BY opened_at DESC')
    .all(telegramId, status);
};

const updatePosition = (positionId, currentPrice, pnlUsd, pnlPercent, feesEarned) => {
  return db.prepare(`
    UPDATE positions 
    SET current_price = ?, pnl_usd = ?, pnl_percent = ?, fees_earned = ?
    WHERE id = ?
  `).run(currentPrice, pnlUsd, pnlPercent, feesEarned, positionId);
};

const closePosition = (positionId) => {
  return db.prepare(`
    UPDATE positions 
    SET status = 'closed', closed_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(positionId);
};

// Whale wallet functions
const addWhaleWallet = (walletAddress, label) => {
  try {
    const result = db.prepare('INSERT INTO whale_wallets (wallet_address, label) VALUES (?, ?)')
      .run(walletAddress, label);
    return result.lastInsertRowid;
  } catch (error) {
    if (error.message.includes('UNIQUE')) {
      return null; // Already exists
    }
    throw error;
  }
};

const getWhaleWallets = () => {
  return db.prepare('SELECT * FROM whale_wallets ORDER BY added_at DESC').all();
};

const removeWhaleWallet = (walletId) => {
  return db.prepare('DELETE FROM whale_wallets WHERE id = ?').run(walletId);
};

// Snipe target functions
const createSnipeTarget = (telegramId, tokenAddress, amountSol, maxSlippage) => {
  const result = db.prepare(`
    INSERT INTO snipe_targets (telegram_id, token_address, amount_sol, max_slippage)
    VALUES (?, ?, ?, ?)
  `).run(telegramId, tokenAddress, amountSol, maxSlippage);
  
  return result.lastInsertRowid;
};

const getPendingSnipes = (telegramId) => {
  return db.prepare('SELECT * FROM snipe_targets WHERE telegram_id = ? AND status = "pending" ORDER BY created_at DESC')
    .all(telegramId);
};

const updateSnipeStatus = (snipeId, status, txSignature = null, poolAddress = null) => {
  return db.prepare(`
    UPDATE snipe_targets 
    SET status = ?, executed_at = CURRENT_TIMESTAMP, tx_signature = ?, pool_address = ?
    WHERE id = ?
  `).run(status, txSignature, poolAddress, snipeId);
};

// Cache functions
const getCachedPool = (address) => {
  const cache = db.prepare('SELECT * FROM pool_cache WHERE address = ? AND updated_at > datetime("now", "-5 minutes")')
    .get(address);
  
  if (cache) {
    return JSON.parse(cache.data);
  }
  return null;
};

const setCachedPool = (address, data) => {
  db.prepare('INSERT OR REPLACE INTO pool_cache (address, data, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)')
    .run(address, JSON.stringify(data));
};

module.exports = {
  db,
  getOrCreateUser,
  setUserWallet,
  setUserSlippage,
  toggleAutoSnipe,
  createAlert,
  getUserAlerts,
  deleteAlert,
  getActiveAlerts,
  markAlertTriggered,
  createPosition,
  getUserPositions,
  updatePosition,
  closePosition,
  addWhaleWallet,
  getWhaleWallets,
  removeWhaleWallet,
  createSnipeTarget,
  getPendingSnipes,
  updateSnipeStatus,
  getCachedPool,
  setCachedPool
};
