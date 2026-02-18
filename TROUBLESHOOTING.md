# Bot Troubleshooting Guide

## Common Issues & Fixes

### Issue 1: "Cannot find module X"
**Solution**: 
```bash
npm install --legacy-peer-deps
```

### Issue 2: "Discord bot won't connect"
**Cause**: Missing or invalid TOKEN in `.env`
**Solution**:
1. Get your bot token from [Discord Developer Portal](https://discord.com/developers/applications)
2. Copy it to `.env`:
   ```
   TOKEN=your_token_here
   ```

### Issue 3: "ReadableStream/Blob is not defined"
**Cause**: Using Node version that's too old or too new
**Solution**:
```bash
nvm use 18  # Use Node.js 18+
npm install --legacy-peer-deps
npm start
```

### Issue 4: Build errors with canvas/better-sqlite3
**Cause**: Native module compilation failed
**Solution**:
```bash
npm install --legacy-peer-deps --build-from-source
# Or use pre-built binaries:
npm install --legacy-peer-deps
```

### Issue 5: Port already in use (usually 3000)
**Cause**: Express server can't bind to port
**Solution**:
1. Kill the process using port 3000:
   ```bash
   lsof -ti:3000 | xargs kill -9
   ```
2. Or change port in `xp.js`

---

## Useful Commands

```bash
# Check Node version
node --version

# Check npm version
npm --version

# List installed modules
npm ls

# Find unused dependencies
npm outdated

# Update all dependencies
npm update --legacy-peer-deps

# Clean cache
npm cache clean --force

# Reinstall everything
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps

# Run bot in background
nohup npm start > bot.log 2>&1 &

# Check bot logs
tail -f bot.log

# Stop bot process
pkill -f "node xp.js"
```

---

## File Structure Quick Reference

```
.
├── xp.js                          # Main entry point
├── config.js                      # Configuration (reads from .env)
├── .env                           # Environment variables (NEVER commit)
├── .env.example                   # Template for .env
├── package.json                   # Dependencies
├── handlers/
│   └── command.js                 # Command loader
├── events/                        # Discord event handlers
├── commands/                      # All bot commands (200+)
├── utils/                         # Utility functions
└── json db/                       # JSON database files
```

---

## Performance Tips

1. **Use Node.js 18**: Best performance and compatibility
   ```bash
   nvm use 18
   ```

2. **Enable caching**:
   - Already configured in code
   - Set `messageCacheMaxSize: 5` in xp.js

3. **Monitor memory usage**:
   ```bash
   node --max-old-space-size=4096 xp.js
   ```

4. **Run with PM2 for auto-restart**:
   ```bash
   npm install -g pm2
   pm2 start xp.js --name "discord-bot"
   pm2 save
   ```

---

## Discord.js Specific Tips

### Event Listeners
All event handlers in `/events` are auto-loaded. Add new files there.

### Command Structure
All commands in `/commands` must export:
```javascript
module.exports = {
  name: "commandname",
  aliases: ["alias1", "alias2"],
  execute: async(client, message, args) => {
    // Command logic
  }
}
```

### Database
- Uses `quick.db` (JSON-based, slower)
- Alternative: Use `better-sqlite3` directly for better performance

---

## Security Checklist

- ✅ `.env` file created with TOKEN placeholder
- ✅ `.gitignore` configured to exclude `.env`
- ✅ Never commit `node_modules/`
- ✅ Use strong, unique bot token
- ✅ Rotate token if exposed
- ✅ Don't share `.env` file

---

## Getting Help

1. **Check logs**: `npm start` will show errors
2. **Read error stack**: Shows which file/line failed
3. **Check .env**: Verify all required values are set
4. **Discord.js Docs**: https://discord.js.org/#/docs
5. **Bot issues**: https://github.com/dhvitOP/multiple-purpose-discord-bot-like-carlbot

---

**Last Updated**: February 17, 2026
**Node Version**: 18.20.8
**Status**: ✅ Ready to use
