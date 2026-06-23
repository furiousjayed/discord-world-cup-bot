require("dotenv").config();

const axios = require("axios");
const { Client, GatewayIntentBits, EmbedBuilder } = require("discord.js");

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

const teamFlags = {
  "South Africa": "🇿🇦",
  "Brazil": "🇧🇷",
  "Scotland": "🏴󠁧󠁢󠁳󠁣󠁴󠁿",
  "Turkey": "🇹🇷",
  "Türkiye": "🇹🇷",
  "Ivory Coast": "🇨🇮",
  "Netherlands": "🇳🇱",
  "Cape Verde": "🇨🇻",
  "France": "🇫🇷",
  "Tunisia": "🇹🇳",
  "Egypt": "🇪🇬",
  "Iraq": "🇮🇶",
  "Portugal": "🇵🇹",
  "Uzbekistan": "🇺🇿",
  "Colombia": "🇨🇴",
  "Ecuador": "🇪🇨",
  "Japan": "🇯🇵",
  "New Zealand": "🇳🇿",
  "Saudi Arabia": "🇸🇦",
  "Austria": "🇦🇹",
  "Ghana": "🇬🇭",
  "South Korea": "🇰🇷",
  "Spain": "🇪🇸",
  "Norway": "🇳🇴",
  "Argentina": "🇦🇷",
  "Democratic Republic of the Congo": "🇨🇩",
  "DR Congo": "🇨🇩",
  "England": "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
  "Czech Republic": "🇨🇿",
  "Czechia": "🇨🇿",
  "Canada": "🇨🇦",
  "Qatar": "🇶🇦",
  "Switzerland": "🇨🇭",
  "Morocco": "🇲🇦",
  "Paraguay": "🇵🇾",
  "Curaçao": "🇨🇼",
  "Curacao": "🇨🇼",
  "Sweden": "🇸🇪",
  "Algeria": "🇩🇿",
  "Jordan": "🇯🇴",
  "Haiti": "🇭🇹",
  "Germany": "🇩🇪",
  "Uruguay": "🇺🇾",
  "Senegal": "🇸🇳",
  "Panama": "🇵🇦",
  "Mexico": "🇲🇽",
  "Bosnia and Herzegovina": "🇧🇦",
  "United States": "🇺🇸",
  "USA": "🇺🇸",
  "Australia": "🇦🇺",
  "Belgium": "🇧🇪",
  "Iran": "🇮🇷",
  "Croatia": "🇭🇷",
};

function teamWithFlag(teamName) {
  return `${teamFlags[teamName] || "🏳️"} ${teamName || "TBD"}`;
}



async function fetchFixtures(endpoint = "/world-cup/fixtures") {
  console.log(`${process.env.WORLD_CUP_API_URL}${endpoint}`);
  const response = await axios.get(`${process.env.WORLD_CUP_API_URL}${endpoint}`, {
    headers: {
      Authorization: `Bearer ${process.env.WORLD_CUP_API_TOKEN}`,
      Accept: "application/json",
    },
    timeout: 10000,
  });


  return response.data.data ?? response.data;
}

function getStatus(m) {
  const now = Math.floor(Date.now() / 1000);
  const matchTime = Number(m.unix_time);

  if (now < matchTime) return "🟡 UPCOMING";
  if (now >= matchTime && now <= matchTime + 7200) return "🔴 LIVE";
  return "⚫ FINISHED";
}

client.once("ready", () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  try {
    if (interaction.commandName === "fixtures") {
      await interaction.deferReply();

      const fixtures = await fetchFixtures("/world-cup/fixtures");

      if (!fixtures.length) {
        return interaction.editReply("⚪ No fixtures available right now.");
      }

      const embed = new EmbedBuilder()
        .setTitle("📅 Match Fixtures")
        .setColor(0x00AE86);

      fixtures.forEach((m) => {
        const matchName = `${teamWithFlag(m.home_team_name)} vs ${teamWithFlag(m.away_team_name)}`;

        embed.addFields({
          name: `${matchName} ${getStatus(m)}`,
          value: `📅 <t:${m.unix_time}:D> • ⏰ <t:${m.unix_time}:T>\n⏳ <t:${m.unix_time}:R>`,
          inline: false,
        });
      });

      return interaction.editReply({ embeds: [embed] });
    }

    if (interaction.commandName === "live") {
      await interaction.deferReply();

      const fixtures = await fetchFixtures("/live");

      if (!fixtures.length) {
        return interaction.editReply("⚪ No live matches right now.");
      }

      const embed = new EmbedBuilder()
        .setTitle("🔴 LIVE MATCHES")
        .setColor(0xFF0000);

      fixtures.forEach((m) => {

        const matchName = `${m.home_team_name} vs ${m.away_team_name}`;
        embed.addFields({
          name: matchName,
          value: `🔥 LIVE NOW\n⚽ ${m.home_score} - ${m.away_score}`,
          inline: false,
        });
      });

      return interaction.editReply({ embeds: [embed] });
    }
  } catch (error) {
    console.error(error.response?.data || error.message);

    if (interaction.deferred || interaction.replied) {
      return interaction.editReply("❌ Failed to load match data from API.");
    }

    return interaction.reply("❌ Failed to load match data from API.");
  }
});

client.login(process.env.TOKEN);
