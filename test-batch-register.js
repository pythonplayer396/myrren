require('dotenv').config();
const Discord = require('discord.js');
const fs = require('fs');
const path = require('path');
const https = require('https');

const token = process.env.TOKEN;
if (!token) throw new Error('TOKEN not set in .env');

const client = new Discord.Client();

// Load all commands
const loadAllCommands = () => {
  const commands = [];
  const commandsDir = path.join(__dirname, 'commands');
  const seenNames = new Set();
  
  const categories = fs.readdirSync(commandsDir);
  
  for (const category of categories) {
    const categoryPath = path.join(commandsDir, category);
    
    if (!fs.statSync(categoryPath).isDirectory()) {
      continue;
    }

    const files = fs.readdirSync(categoryPath).filter(file => file.endsWith('.js'));
    
    for (const file of files) {
      try {
        const filePath = path.join(categoryPath, file);
        delete require.cache[require.resolve(filePath)];
        const cmd = require(filePath);
        
        if (cmd.name) {
          let commandName = cmd.name
            .toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^a-z0-9_-]/g, '')
            .substring(0, 32);
          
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
            description = `The ${cmd.name} command`;
          }
          
          if (description.length < 1) {
            description = 'Execute this command';
          } else if (description.length > 100) {
            description = description.substring(0, 97) + '...';
          }
          
          const slashCmd = {
            name: commandName,
            description: description
          };
          
          if (cmd.help?.options && Array.isArray(cmd.help.options)) {
            // Validate and clean options
            slashCmd.options = cmd.help.options
              .filter(opt => opt && opt.name && opt.description && typeof opt.type === 'number')
              .map(opt => ({
                name: opt.name.substring(0, 32).toLowerCase(),
                description: opt.description.substring(0, 100),
                type: opt.type,
                required: opt.required || false
              }));
          }
          
          commands.push(slashCmd);
        }
      } catch (err) {
        // skip
      }
    }
  }
  
  return commands;
};

// Make REST request
const makeRequest = (method, path, body) => {
  return new Promise((resolve, reject) => {
    const token = process.env.TOKEN;
    const options = {
      hostname: 'discord.com',
      path: `/api/v10${path}`,
      method: method,
      headers: {
        'Authorization': `Bot ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': 'DiscordBot (discord.js v12)'
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      
      res.on('data', chunk => {
        data += chunk;
      });

      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            resolve(data);
          }
        } else {
          const error = new Error(`${res.statusCode}: ${data}`);
          error.statusCode = res.statusCode;
          reject(error);
        }
      });
    });

    req.on('error', reject);
    
    if (body) {
      req.write(JSON.stringify(body));
    }
    
    req.end();
  });
};

client.on('ready', async () => {
  try {
    console.log(`✅ Logged in as ${client.user.tag}\n`);
    
    const commands = loadAllCommands();
    console.log(`📝 Loaded ${commands.length} total commands\n`);
    
    // Test batches of increasing size using PUT (not POST)
    const testSizes = [1, 5, 10, 25, 50, 100];
    
    for (const size of testSizes) {
      const batch = commands.slice(0, size);
      
      console.log(`\n🧪 Testing batch of ${size} commands...`);
      console.log(`  First: ${batch[0].name}, Last: ${batch[batch.length-1].name}`);
      console.log(`  Payload size: ${(JSON.stringify(batch).length / 1024).toFixed(2)} KB`);
      
      try {
        // Use PUT to replace all commands (not POST to add)
        const result = await makeRequest('PUT', `/applications/${client.user.id}/commands`, batch);
        console.log(`  ✅ SUCCESS - ${size} commands registered with PUT!`);
      } catch (err) {
        console.log(`  ❌ FAILED - ${err.message.substring(0, 100)}`);
        
        // Test individual commands
        if (size > 1) {
          console.log(`\n  🔍 Finding problematic command...`);
          for (let i = 0; i < Math.min(batch.length, 10); i++) {
            try {
              await makeRequest('PUT', `/applications/${client.user.id}/commands`, [batch[i]]);
              process.stdout.write('.');
            } catch (cmdErr) {
              console.log(`\n     ❌ Problem at index ${i}: ${batch[i].name}`);
              console.log(`        ${batch[i].name} - ${cmdErr.message.substring(0, 150)}`);
              break;
            }
          }
        }
        break;
      }
    }
    
    console.log('\n\n✅ Test completed');
    
  } catch (err) {
    console.error('❌ Error:', err.message);
  }

  client.destroy();
  process.exit(0);
});

client.login(token);
