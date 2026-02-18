const fs = require('fs');
const path = require('path');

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
            description: description,
            options: cmd.help?.options || []
          };
          
          commands.push(slashCmd);
        }
      } catch (err) {
        // Silently skip commands with errors
      }
    }
  }
  
  return commands;
};

// Validate commands
const validateCommands = (commands) => {
  const issues = [];
  
  commands.forEach((cmd, idx) => {
    // Validate name
    if (!cmd.name || typeof cmd.name !== 'string') {
      issues.push(`[${idx}] Missing or invalid name`);
    } else if (cmd.name.length > 32) {
      issues.push(`[${idx}] Name too long: "${cmd.name}" (${cmd.name.length} chars)`);
    } else if (!/^[\w-]{1,32}$/.test(cmd.name)) {
      issues.push(`[${idx}] Name has invalid characters: "${cmd.name}"`);
    }
    
    // Validate description
    if (!cmd.description || typeof cmd.description !== 'string') {
      issues.push(`[${idx}] Missing or invalid description for "${cmd.name}"`);
    } else if (cmd.description.length < 1 || cmd.description.length > 100) {
      issues.push(`[${idx}] Description invalid length for "${cmd.name}": ${cmd.description.length} chars`);
    }
    
    // Validate options if present
    if (cmd.options && Array.isArray(cmd.options)) {
      cmd.options.forEach((opt, optIdx) => {
        if (!opt.name || typeof opt.name !== 'string') {
          issues.push(`[${idx}.opt${optIdx}] Missing option name for "${cmd.name}"`);
        } else if (opt.name.length > 32) {
          issues.push(`[${idx}.opt${optIdx}] Option name too long for "${cmd.name}"`);
        }
        
        if (!opt.description || typeof opt.description !== 'string') {
          issues.push(`[${idx}.opt${optIdx}] Missing option description for "${cmd.name}"`);
        } else if (opt.description.length < 1 || opt.description.length > 100) {
          issues.push(`[${idx}.opt${optIdx}] Option description invalid length for "${cmd.name}"`);
        }
        
        if (!opt.type || typeof opt.type !== 'number') {
          issues.push(`[${idx}.opt${optIdx}] Missing or invalid option type for "${cmd.name}"`);
        }
      });
    }
  });
  
  return issues;
};

console.log('🔍 Analyzing all commands...\n');

const commands = loadAllCommands();
console.log(`✅ Loaded ${commands.length} commands`);

const issues = validateCommands(commands);
console.log(`\n⚠️  Found ${issues.length} validation issues:\n`);

if (issues.length > 0) {
  issues.slice(0, 20).forEach(issue => console.log(`  ${issue}`));
  if (issues.length > 20) {
    console.log(`  ... and ${issues.length - 20} more issues`);
  }
} else {
  console.log('  ✅ No validation issues found!');
}

console.log(`\n📊 First 10 commands:\n`);
commands.slice(0, 10).forEach((cmd, i) => {
  console.log(`${i + 1}. ${cmd.name}`);
  console.log(`   Description: "${cmd.description}"`);
  if (cmd.options && cmd.options.length > 0) {
    console.log(`   Options: ${cmd.options.length}`);
  }
});
