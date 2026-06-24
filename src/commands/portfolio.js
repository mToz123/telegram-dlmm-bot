const { getUserPositions } = require('../database');
const { formatNumber, formatCurrency } = require('../meteora');

// Portfolio command
async function handlePortfolio(bot, chatId, telegramId) {
  try {
    const positions = getUserPositions(telegramId, 'open');
    
    if (positions.length === 0) {
      return bot.sendMessage(chatId, '📭 You have no open positions.\n\nAdd liquidity to DLMM pools to track here!');
    }
    
    let totalPnL = 0;
    let totalValue = 0;
    
    let message = '💼 *Your Portfolio*\n\n';
    
    positions.forEach((pos, index) => {
      const pnlSign = pos.pnl_percent >= 0 ? '+' : '';
      const pnlEmoji = pos.pnl_percent >= 0 ? '📈' : '📉';
      
      totalPnL += pos.pnl_usd || 0;
      totalValue += (pos.amount_x * pos.current_price) + pos.amount_y;
      
      message += `${index + 1}. *Position #${pos.id}*\n`;
      message += `   Pool: \`${pos.pool_address.slice(0, 8)}...\`\n`;
      message += `   ${pnlEmoji} PnL: ${pnlSign}${formatCurrency(pos.pnl_usd || 0)} (${pnlSign}${(pos.pnl_percent || 0).toFixed(2)}%)\n`;
      message += `   💰 Fees: ${formatCurrency(pos.fees_earned || 0)}\n`;
      message += `   📅 Opened: ${new Date(pos.opened_at).toLocaleDateString()}\n\n`;
    });
    
    const totalPnLSign = totalPnL >= 0 ? '+' : '';
    message += `*📊 Total PnL:* ${totalPnLSign}${formatCurrency(totalPnL)}\n`;
    message += `*💵 Total Value:* ${formatCurrency(totalValue)}\n`;
    
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    
  } catch (error) {
    console.error('Error in /portfolio:', error);
    bot.sendMessage(chatId, '❌ Failed to fetch portfolio.');
  }
}

// PnL command
async function handlePnL(bot, chatId, telegramId) {
  try {
    const openPositions = getUserPositions(telegramId, 'open');
    const closedPositions = getUserPositions(telegramId, 'closed');
    
    let openPnL = 0;
    let closedPnL = 0;
    let totalFees = 0;
    
    openPositions.forEach(pos => {
      openPnL += pos.pnl_usd || 0;
      totalFees += pos.fees_earned || 0;
    });
    
    closedPositions.forEach(pos => {
      closedPnL += pos.pnl_usd || 0;
      totalFees += pos.fees_earned || 0;
    });
    
    const totalPnL = openPnL + closedPnL;
    
    let message = '📊 *PnL Summary*\n\n';
    message += `*Open Positions:*\n`;
    message += `   💼 Count: ${openPositions.length}\n`;
    message += `   💵 PnL: ${formatCurrency(openPnL)}\n\n`;
    
    message += `*Closed Positions:*\n`;
    message += `   ✅ Count: ${closedPositions.length}\n`;
    message += `   💵 PnL: ${formatCurrency(closedPnL)}\n\n`;
    
    message += `*Total:*\n`;
    message += `   💰 Total PnL: ${formatCurrency(totalPnL)}\n`;
    message += `   🎁 Total Fees: ${formatCurrency(totalFees)}\n`;
    message += `   📈 Net: ${formatCurrency(totalPnL + totalFees)}\n`;
    
    bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    
  } catch (error) {
    console.error('Error in /pnl:', error);
    bot.sendMessage(chatId, '❌ Failed to calculate PnL.');
  }
}

module.exports = {
  handlePortfolio,
  handlePnL
};
