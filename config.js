require('dotenv').config();

module.exports = {
    "registercommands" : process.env.REGISTER_COMMANDS === 'true', //Write True If You Are Launching The Bot First Time
    "token": process.env.TOKEN, //Your Super Secret Bot Token
    "imageapi": process.env.IMAGE_API, //Your Amethyste Api You can get it from https://api.amethyste.moe/
    "ownerID": process.env.OWNER_ID ? [process.env.OWNER_ID] : [], //Your Discord User ID
    "prefix": process.env.PREFIX || "/", //Your Bot's Prefix
    "chat": {
        "url": process.env.CHAT_URL,
        "bid": process.env.CHAT_BID,
        "key": process.env.CHAT_KEY,
        "uid": process.env.CHAT_UID
    }, // You can get This Things from https://brainshop.ai
    "api": process.env.YOUTUBE_API, // Your Youtube Api
    "youtubeAPI": process.env.YOUTUBE_API, // Your Youtube Api
    "mainprefix": process.env.PREFIX || "/", // Bot Prefix
    "owner": process.env.OWNER_NAME || "Bot Owner", // Owner Name

    "basiclang": process.env.LANGUAGE || "en", //The basic language of the bot, "fr" for French and "en" for English
    "embeds": {
        "color": process.env.EMBED_COLOR || "BLUE", //Embed color (in English)
        "footers": process.env.EMBED_FOOTER || "GIVEAWAY 🎉 🎉" //Embed footer
    },

    "events": {
        "addcolor": process.env.EVENT_ADD_COLOR || "GREEN", //The color of the event add (in English)
        "remcolor": process.env.EVENT_REMOVE_COLOR || "RED" //The color of the event remove (in English)
    },

    "reaction": process.env.GIVEAWAY_REACTION || "🎉", //Reaction to the giveaways if you in the console you see 'unknown emoji' that's what this emoji is not recognized by Discord

    "grole": process.env.GIVEAWAY_ROLE || "Giveaway Manager", //If the member doesn't have permission to handle messages he can still use the giveaways commands if he has the role configured right here

    "auth": {
        "support": process.env.SUPPORT_SERVER || "https://discord.gg/FafYfmmg4Q", //The link of your Discord server
        "dperms": process.env.DEFAULT_PERMISSIONS || "8" //The permissions that the bot asks on we want to add it on a Discord server (8 = moderator)
    }
} 