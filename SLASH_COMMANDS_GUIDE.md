# Slash Commands Management

Since the previous bot already has slash commands registered, you need to manage them properly.

## Commands

### List All Slash Commands
```bash
node manage-slash-commands.js list
```
Shows all registered global and guild-specific slash commands.

### Clear All Slash Commands
```bash
node manage-slash-commands.js clear
```
Removes all previously registered slash commands (from the old bot).
⚠️ **Run this first if you're having issues with duplicate commands**

### Register New Slash Commands
```bash
node manage-slash-commands.js register
```
Registers the new `/hello` and `/say` slash commands.

## Workflow to Update Commands

1. **Clear old commands** (if they're conflicting):
   ```bash
   node manage-slash-commands.js clear
   ```

2. **Register new commands**:
   ```bash
   node manage-slash-commands.js register
   ```

3. **Verify commands are registered**:
   ```bash
   node manage-slash-commands.js list
   ```

4. **Start the bot**:
   ```bash
   npm start
   ```

## Why Slash Commands Matter

- **Prefix commands** (`.help`, `.ping`) - Already working
- **Slash commands** (`/hello`, `/say`) - Need to be registered in Discord
- Bot can support both types simultaneously

## Troubleshooting

### Slash commands don't appear in Discord
1. Run `node manage-slash-commands.js clear` to remove old commands
2. Run `node manage-slash-commands.js register` to add new ones
3. Reload Discord client (Ctrl+R or Cmd+R)
4. Check if you have permission to use slash commands in that server

### Commands show but don't work
- Ensure bot has `applications.commands` permission
- Check bot is logged in and ready (watch console output)
- Verify bot token in `.env` is correct

### Rate limited
- Discord has rate limits. Wait a few minutes between operations
- Don't run register/clear commands repeatedly
