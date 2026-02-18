const Discord = require("discord.js");
const { Message } = require("discord.js");
const fs = require("fs");

module.exports = async (client) => {
    
    client.user.setActivity(`Your Commands!!! | /help FOr My Commands | Also Watching ${client.guilds.cache.size} Servers`, { type : "WATCHING" });
   
    // Handle slash command interactions
    client.ws.on('INTERACTION_CREATE', async (interaction) => {
        try {
            // Immediately acknowledge the interaction to prevent timeout
            const command = interaction.data.name.toLowerCase();
            
            console.log(`[Interaction] Received: ${command}`);
            
            // Call the command handler - it should send a response
            await client.slash.commandsrun(interaction, client);
        } catch (error) {
            console.error(`[Interaction Error] Failed to handle interaction:`, error);
            // Try to send an error response if not already responded
            try {
                await client.api.interactions(interaction.id, interaction.token).callback.post({
                    data: {
                        type: 4,
                        data: { content: "❌ An error occurred processing your command" }
                    }
                });
            } catch (e) {}
        }
    })          
             
    // Optional: Send status message to a log channel if it exists
    const logChannelId = process.env.LOG_CHANNEL_ID || "832304800204062760";
    const channel = client.channels.cache.get(logChannelId);
    
    if (channel && channel.isText()) {
        try {
            const msg = await channel.send("✅ BOT RESTARTED | UPDATING 🌀");
            setTimeout(function() {
                msg.edit('✅ EVERYTHING UPDATED SUCCESSFULLY | BOT STATUS ONLINE 🟢').catch(err => console.log("Could not update status message"));
            }, 7000);
        } catch (error) {
            console.log(`[Ready] Could not send log message to channel ${logChannelId}: ${error.message}`);
        }
    } else {
        console.log(`[Ready] Log channel not found or not accessible: ${logChannelId}`);
    }
    
    console.log("THE BOT IS READY TO USE ✅")
}