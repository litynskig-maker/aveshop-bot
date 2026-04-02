require("dotenv").config();
const {
  Client,
  GatewayIntentBits,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  EmbedBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ChannelType,
  REST,
  Routes,
  ButtonBuilder,
  ButtonStyle
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

// ===== CONFIG =====
const TOKEN = process.env.TOKEN;
const CLIENT_ID = "1475155632796602388";
const GUILD_ID = "1485268276614529085";
const CATEGORY_ID = "1485350128188526804";
const VERIFIED_ROLE_ID = "1485268276635238466";
const LEGIT_CHANNEL_ID = "1485268277855780915";

// ===== EMOJI =====
const EMOJI_ARROW = "<a:arrow:1488218782458450000>";

// ===== KOMENDY =====
const commands = [
  { name: "ticket", description: "Panel ticketów" },
  { name: "weryfikacja", description: "Panel weryfikacji" },
  {
    name: "legit",
    description: "Dodaj legitcheck",
    options: [
      { name: "klient", type: 6, description: "Klient", required: true },
      { name: "sprzedawca", type: 6, description: "Sprzedawca", required: true },
      { name: "farma", type: 3, description: "Farma", required: true },
      { name: "numer", type: 3, description: "Numer legitchecka", required: true },
      { name: "screen", type: 11, description: "Dowód (zdjęcie)", required: true }
    ]
  }
];

const rest = new REST({ version: "10" }).setToken(TOKEN);

(async () => {
  await rest.put(
    Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
    { body: commands }
  );
})();

client.once("ready", () => {
  console.log(`🔥 ${client.user.tag}`);
});

// ===== INTERACTIONS =====
client.on("interactionCreate", async (interaction) => {

  // ===== WERYFIKACJA =====
  if (interaction.isChatInputCommand() && interaction.commandName === "weryfikacja") {

    const embed = new EmbedBuilder()
      .setColor("#2b2d31")
      .setTitle(" **```                 ✅︲Aveshop × weryfikacja                 ```**")
      .setDescription(
`\`\`\`                           ✔️                     \`\`\` Aby się zweryfikować i otrzymać pełen dostęp do serwera typu chat, oraz próbować swojego szczęścia w częstych konkursach, proszę kliknij poniższy przycisk

\`\`\`
(Po zweryfikowaniu będziemy mogli przywrócić cię na serwer gdy ten dostałby t3rma)
\`\`\``
      );

    const button = new ButtonBuilder()
      .setCustomId("verify_button")
      .setLabel("✅︲Zweryfikuj")
      .setStyle(ButtonStyle.Success);

    return interaction.reply({
      embeds: [embed],
      components: [new ActionRowBuilder().addComponents(button)]
    });
  }

  if (interaction.isButton() && interaction.customId === "verify_button") {

    const a = Math.floor(Math.random() * 10) + 1;
    const b = Math.floor(Math.random() * 10) + 1;

    const modal = new ModalBuilder()
      .setCustomId(`verify_${a+b}`)
      .setTitle("Rozwiąż zadanie");

    const input = new TextInputBuilder()
      .setCustomId("ans")
      .setLabel(`${a} + ${b}`)
      .setStyle(TextInputStyle.Short);

    modal.addComponents(new ActionRowBuilder().addComponents(input));

    return interaction.showModal(modal);
  }

  if (interaction.isModalSubmit() && interaction.customId.startsWith("verify_")) {

    const correct = interaction.customId.split("_")[1];
    const ans = interaction.fields.getTextInputValue("ans");

    if (ans === correct) {
      await interaction.member.roles.add(VERIFIED_ROLE_ID);
      return interaction.reply({ content: "✅ Zweryfikowano!", ephemeral: true });
    } else {
      return interaction.reply({ content: "❌ Błędna odpowiedź", ephemeral: true });
    }
  }

  // ===== TICKET =====
  if (interaction.isChatInputCommand() && interaction.commandName === "ticket") {

    const embed = new EmbedBuilder()
      .setColor("#2b2d31")
      .setDescription(
`# **\`\`\`            🎫︲Aveshop × utwórz ticketa\`\`\`**

> ${EMOJI_ARROW}︲**Chcesz** __zakupić__ farmę lub potrzebujesz pomocy?

> ${EMOJI_ARROW}︲**Wybierz opcję poniżej**`
      );

    const menu = new StringSelectMenuBuilder()
      .setCustomId("ticket_select")
      .addOptions([
        { label: "Zakup", value: "zakup" },
        { label: "Rekrutacja", value: "rekrutacja" },
        { label: "Pytanie", value: "pytanie" },
        { label: "Inne", value: "inne" }
      ]);

    return interaction.reply({
      embeds: [embed],
      components: [new ActionRowBuilder().addComponents(menu)]
    });
  }

  // ===== LEGIT (PERFECT) =====
  if (interaction.isChatInputCommand() && interaction.commandName === "legit") {

    await interaction.deferReply();

    const klient = interaction.options.getUser("klient");
    const sprzedawca = interaction.options.getUser("sprzedawca");
    const farma = interaction.options.getString("farma");
    const numer = interaction.options.getString("numer");
    const screen = interaction.options.getAttachment("screen");

    const channel = interaction.guild.channels.cache.get(LEGIT_CHANNEL_ID);

    await channel.setName(`🎈︲lɛgɩtˑchɛcks➔${numer}`);

    const embed = new EmbedBuilder()
      .setColor("#2b2d31")
      .setDescription(
`# \`\`\` ✅ Legitcheck #${numer}\`\`\`

\`💸\` × Dziękujemy wam za zaufanie  
\`👤\` × Seller: <@${sprzedawca.id}>  

\`📦\` × Klient otrzymał swoje zamówienie dowód poniżej!

\`\`\`fix
✔ Legitcheck × Aveshop
✔ Farma: ${farma}
✔ Klient: ${klient.username}
\`\`\``
      )
      .setImage(screen.url);

    await channel.send({
      content: `<@${klient.id}> <@${sprzedawca.id}>`,
      embeds: [embed]
    });

    await interaction.editReply({
      content: "✅ Legitcheck dodany!"
    });
  }

});

// ===== POWITALNIA =====
const WELCOME_CHANNEL_ID = "1485268277478555819";
const REGULAMIN_CHANNEL_ID = "1485268277478555822";

client.on("guildMemberAdd", async (member) => {
  const channel = member.guild.channels.cache.get(WELCOME_CHANNEL_ID);
  if (!channel) return;

  const embed = new EmbedBuilder()
    .setColor("#2b2d31")
    .setTitle("`👋 AveShop × WITAMY`")
    .setDescription(
`> \`📦\` Dzięki za dołączenie na serwer **${member.guild.name}**
> \`👤\` Dołączono <t:${Math.floor(member.joinedTimestamp / 1000)}:R>
> \`📊\` Jest nas: **${member.guild.memberCount}**

📜 Regulamin: <#${REGULAMIN_CHANNEL_ID}>`
    );

  channel.send({ embeds: [embed] });
});

client.login(TOKEN);