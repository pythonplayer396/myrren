#!/usr/bin/env node
/**
 * Slash Command Manager for Discord.js v12
 * Dynamically registers all commands from /commands directory
 * 
 * Usage:
 *   node manage-slash-commands.js list     - List all slash commands
 *   node manage-slash-commands.js clear    - Clear all slash commands
 *   node manage-slash-commands.js register - Register all commands from /commands
 */

require('dotenv').config();
const Discord = require('discord.js');
const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

const client = new Discord.Client();
const token = process.env.TOKEN;
const command = process.argv[2];

if (!token) {
  console.error('❌ Error: TOKEN not found in .env file');
  process.exit(1);
}

// Use REST API directly for slash commands
const makeRequest = async (method, endpoint, body = null) => {
  const url = `https://discord.com/api/v10${endpoint}`;
  const headers = {
    'Authorization': `Bot ${token}`,
    'Content-Type': 'application/json'
  };

  try {
    const response = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : null
    });

    if (!response.ok) {
      const error = await response.json();
      const statusCode = response.status;
      throw new Error(`${statusCode}: ${error.message || 'Unknown error'}`);
    }

    return await response.json();
  } catch (err) {
    throw err;
  }
};

// Delay function
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Load all commands from /commands directory
const loadAllCommands = () => {
  const commands = [];
  const commandsDir = path.join(__dirname, 'commands');
  const seenNames = new Set();
  
  const categories = fs.readdirSync(commandsDir);
  
  for (const category of categories) {
    const categoryPath = path.join(commandsDir, category);
    
    // Skip if not a directory
    if (!fs.statSync(categoryPath).isDirectory()) {
      continue;
    }

    const files = fs.readdirSync(categoryPath).filter(file => file.endsWith('.js'));
    
    for (const file of files) {
      try {
        const filePath = path.join(categoryPath, file);
        const cmd = require(filePath);
        
        if (cmd.name) {
          // Create slash command object
          let commandName = cmd.name
            .toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^a-z0-9_-]/g, '') // Remove invalid characters
            .substring(0, 32); // Discord limit
          
          // Skip if command name is empty or duplicated
          if (!commandName || seenNames.has(commandName)) {
            continue;
          }
          
          seenNames.add(commandName);
          
          let description = 'No description available';
          
          if (cmd.help?.description) {
            description = cmd.help.description;
          } else if (cmd.description) {
            description = cmd.description;
          } else {
            // Auto-generate from command name
            description = `The ${cmd.name} command`;
          }
          
          // Validate description length (must be 1-100 characters)
          if (description.length < 1) {
            description = 'Execute this command';
          } else if (description.length > 100) {
            description = description.substring(0, 97) + '...';
          }
          
          const slashCmd = {
            name: commandName,
            description: description
          };
          
          // Add options only if they're valid
          if (cmd.help?.options && Array.isArray(cmd.help.options)) {
            const cleanedOpts = [];
            for (const opt of cmd.help.options) {
              if (opt && opt.name && opt.description && typeof opt.type === 'number') {
                cleanedOpts.push({
                  name: String(opt.name).substring(0, 32).toLowerCase().replace(/[^a-z0-9_-]/g, ''),
                  description: String(opt.description).substring(0, 100),
                  type: opt.type,
                  required: Boolean(opt.required) || false
                });
              }
            }
            if (cleanedOpts.length > 0) {
              slashCmd.options = cleanedOpts;
            }
          }
          
          commands.push(slashCmd);
        }
      } catch (err) {
        // Silently skip commands with errors
      }
    }
  }
  
  return commands;
};

client.on('ready', async () => {
  try {
    console.log(`✅ Logged in as ${client.user.tag}\n`);
    
    if (!command) {
      console.log('📋 Usage:');
      console.log('  node manage-slash-commands.js list     - List all registered slash commands');
      console.log('  node manage-slash-commands.js clear    - Clear all slash commands');
      console.log('  node manage-slash-commands.js register - Register all 200+ commands as slash commands\n');
      client.destroy();
      process.exit(0);
    }

    const clientId = client.user.id;

    if (command === 'list') {
      console.log('📝 Global Slash Commands:');
      try {
        const globalCommands = await makeRequest('GET', `/applications/${clientId}/commands`);
        if (globalCommands.length === 0) {
          console.log('  (none)');
        } else {
          console.log(`  Total: ${globalCommands.length} commands\n`);
          globalCommands.forEach(cmd => {
            console.log(`  - /${cmd.name}`);
          });
        }
      } catch (err) {
        console.error(`  ❌ Error: ${err.message}`);
      }

      console.log('\n📝 Guild Commands:');
      for (const guild of client.guilds.cache.values()) {
        try {
          const guildCommands = await makeRequest('GET', `/applications/${clientId}/guilds/${guild.id}/commands`);
          console.log(`\n  ${guild.name}: ${guildCommands.length} commands`);
          if (guildCommands.length > 0) {
            guildCommands.slice(0, 10).forEach(cmd => {
              console.log(`    - /${cmd.name}`);
            });
            if (guildCommands.length > 10) {
              console.log(`    ... and ${guildCommands.length - 10} more`);
            }
          }
        } catch (err) {
          console.error(`    ❌ Error: ${err.message}`);
        }
      }
    }

    else if (command === 'clear') {
      console.log('🗑️  Clearing all slash commands...\n');
      
      // Clear global commands
      console.log('  Clearing global commands...');
      try {
        await makeRequest('PUT', `/applications/${clientId}/commands`, []);
        console.log('  ✅ Global commands cleared');
      } catch (err) {
        console.error(`  ❌ Error: ${err.message}`);
      }

      // Clear guild commands
      for (const guild of client.guilds.cache.values()) {
        try {
          console.log(`  Clearing commands for ${guild.name}...`);
          await makeRequest('PUT', `/applications/${clientId}/guilds/${guild.id}/commands`, []);
        } catch (err) {
          console.error(`    ❌ Error: ${err.message}`);
        }
      }
      console.log('\n✅ All slash commands cleared!');
    }

    else if (command === 'register') {
      console.log('📝 Loading all commands from /commands directory...\n');
      
      const commands = loadAllCommands();
      console.log(`Found ${commands.length} commands to register\n`);
      
      if (commands.length === 0) {
        console.warn('⚠️  No commands found in /commands directory');
        client.destroy();
        process.exit(0);
      }

      // Log sample commands for debugging
      console.log('📋 Sample commands:');
      commands.slice(0, 3).forEach((cmd, i) => {
        console.log(`  ${i + 1}. ${cmd.name} - ${cmd.description}`);
      });
      console.log();
      
      console.log(`📝 Registering slash commands...\n`);
      
      // Register globally (max 100)
      console.log('  Registering global commands...');
      try {
        const globalCommands = commands.slice(0, 100);
        if (commands.length > 100) {
          console.log(`  ⚠️  ${commands.length} commands found, registering first 100 globally\n`);
        }
        
        console.log(`  Sending ${globalCommands.length} commands to Discord...`);
        await makeRequest('PUT', `/applications/${clientId}/commands`, globalCommands);
        console.log(`  ✅ Registered ${globalCommands.length} global commands`);
      } catch (err) {
        console.error(`  ❌ Error: ${err.message}`);
      }

      // Register remaining commands to guild if available
      if (commands.length > 100) {
        const guildCommands = commands.slice(100);
        const guild = client.guilds.cache.first();
        
        if (guild) {
          console.log(`\n  Waiting 5 seconds before guild registration...`);
          await delay(5000);
          
          console.log(`  Registering ${guildCommands.length} additional commands to ${guild.name}...`);
          try {
            await makeRequest('PUT', `/applications/${clientId}/guilds/${guild.id}/commands`, guildCommands);
            console.log(`  ✅ Registered ${guildCommands.length} guild-specific commands`);
          } catch (err) {
            console.error(`  ❌ Error: ${err.message}`);
          }
        }
      }

      console.log(`\n✅ Slash command registration completed!`);
      console.log('\n📌 Note: Commands may take up to 1 hour to appear in Discord');
      console.log('   Restart Discord or use Ctrl+Shift+Delete to clear cache for faster updates');
    }

    else {
      console.error(`❌ Unknown command: ${command}`);
      process.exit(1);
    }
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }

  client.destroy();
  process.exit(0);
});

client.login(token);
