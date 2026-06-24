const cron = require('node-cron');
const { getActiveAlerts, markAlertTriggered } = require('./database');
const { getTokenPrice } = require('./meteora');
const bot = require('./index');

console.log('⏰ Alert scheduler started...');

// Check alerts every 1 minute
cron.schedule('* * * * *', async () => {
  try {
    const alerts = getActiveAlerts();
    
    if (alerts.length === 0) return;
    
    console.log(`⏰ Checking ${alerts.length} active alerts...`);
    
    for (const alert of alerts) {
      try {
        const currentPrice = await getTokenPrice(alert.token_address);
        
        if (!currentPrice) continue;
        
        let triggered = false;
        
        if (alert.condition === 'above' && currentPrice >= alert.target_price) {
          triggered = true;
        } else if (alert.condition === 'below' && currentPrice <= alert.target_price) {
          triggered = true;
        }
        
        if (triggered) {
          markAlertTriggered(alert.id);
          
          const message = `
🔔 *ALERT TRIGGERED!*

Alert #${alert.id} has been triggered!

📍 Token: \`${alert.token_address}\`
💵 Current Price: $${currentPrice.toFixed(4)}
🎯 Target Price: $${alert.target_price}
📊 Condition: ${alert.condition}

_Alert has been marked as completed._
          `.trim();
          
          bot.sendMessage(alert.telegram_id, message, { parse_mode: 'Markdown' });
          
          console.log(`✅ Alert #${alert.id} triggered for user ${alert.telegram_id}`);
        }
        
      } catch (error) {
        console.error(`Error checking alert #${alert.id}:`, error.message);
      }
    }
    
  } catch (error) {
    console.error('Error in alert scheduler:', error);
  }
});

module.exports = {};
