const moment = require('moment');
const Discord = require("discord.js");
const config = require("../config.js");

const commandsrun = async (interaction, client) => {
    const commandName = interaction.data.name.toLowerCase();
    const args = interaction.data.options || [];
    
    try {
        console.log(`[Slash Command] ${commandName} from ${interaction.member.user.username}`);
        
        // Try to find the command in loaded commands
        let cmd = client.commands.get(commandName);
        if (!cmd && client.aliases) {
            cmd = client.commands.get(client.aliases.get(commandName));
        }
        
        // If command not found, send error
        if (!cmd) {
            return client.api.interactions(interaction.id, interaction.token).callback.post({
                data: {
                    type: 4,
                    data: {
                        content: `❌ Command **${commandName}** not found`
                    }
                }
            }).catch(e => console.error('Error sending not found response:', e));
        }
        
        // Create message-like object
        const msg = {
            author: interaction.member.user,
            member: {
                user: interaction.member.user,
                // Add hasPermission method for compatibility with existing commands
                hasPermission: (permission) => {
                    try {
                        const memberObj = client.guilds.cache.get(interaction.guild_id)?.members.cache.get(interaction.member.user.id);
                        if (!memberObj) return false;
                        return memberObj.permissions.has(permission);
                    } catch (e) {
                        console.warn(`[Permission Check] Error:`, e.message);
                        return false;
                    }
                }
            },
            guild: client.guilds.cache.get(interaction.guild_id),
            channel: client.channels.cache.get(interaction.channel_id),
            content: commandName,
            reply: async (content) => {
                const text = typeof content === 'string' ? content : (content.content || String(content));
                return client.api.interactions(interaction.id, interaction.token).callback.post({
                    data: { type: 4, data: { content: text } }
                }).catch(e => console.error('Error replying:', e));
            },
            send: async (content) => {
                const text = typeof content === 'string' ? content : (content.content || String(content));
                return client.api.interactions(interaction.id, interaction.token).callback.post({
                    data: { type: 4, data: { content: text } }
                }).catch(e => console.error('Error sending:', e));
            }
        };
        
        // Convert args
        const cmdArgs = [];
        if (args && Array.isArray(args)) {
            for (const arg of args) {
                cmdArgs.push(String(arg.value || ''));
            }
        }
        
        // Execute the command
        if (cmd.execute && typeof cmd.execute === 'function') {
            await cmd.execute(client, msg, cmdArgs, {});
        } else {
            console.warn(`Command ${commandName} has no execute method`);
            return client.api.interactions(interaction.id, interaction.token).callback.post({
                data: {
                    type: 4,
                    data: {
                        content: `⚠️ Command **${commandName}** couldn't be executed`
                    }
                }
            }).catch(e => console.error('Error:', e));
        }
        
    } catch (error) {
        console.error(`[Slash Error] ${commandName}:`, error.message);
        try {
            return client.api.interactions(interaction.id, interaction.token).callback.post({
                data: {
                    type: 4,
                    data: {
                        content: `❌ Error: ${error.message || 'Unknown error'}`
                    }
                }
            }).catch(e => console.error('Error sending error:', e));
        } catch (e) {
            console.error('Failed to send error response:', e);
        }
    }
};

module.exports = { commandsrun };
