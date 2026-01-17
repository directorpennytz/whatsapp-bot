const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require("@whiskeysockets/baileys")
const qrcode = require("qrcode-terminal")

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState("./auth")

    const sock = makeWASocket({
        auth: state,
        browser: ["WhatsApp Bot", "Chrome", "1.0.0"]
    })

    // Save session
    sock.ev.on("creds.update", saveCreds)

    // Connection handler (QR + reconnect)
    sock.ev.on("connection.update", (update) => {
        const { connection, lastDisconnect, qr } = update

        // Show QR
        if (qr) {
            console.log("📱 SCAN QR CODE HII KWENYE WHATSAPP")
            qrcode.generate(qr, { small: true })
        }

        if (connection === "open") {
            console.log("✅ BOT IMECONNECT NA WHATSAPP KIKAMILIFU")
        }

        if (connection === "close") {
            const shouldReconnect =
                lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut

            console.log("⚠️ Connection imekatika. Reconnecting...", shouldReconnect)

            if (shouldReconnect) {
                startBot()
            }
        }
    })

    // Message handler
    sock.ev.on("messages.upsert", async ({ messages }) => {
        const msg = messages[0]
        if (!msg.message) return

        const sender = msg.key.remoteJid
        const text =
            msg.message.conversation ||
            msg.message.extendedTextMessage?.text ||
            ""

        console.log("📩 Message:", text)

        // Simple reply
        if (text.toLowerCase() === "hi") {
            await sock.sendMessage(sender, {
                text: "Habari 👋\nBot yako iko active sasa 🤖"
            })
        }

        // Menu example
        if (text === "1") {
            await sock.sendMessage(sender, {
                text: "📌 HUDUMA ZETU\n1️⃣ Website\n2️⃣ Online Ads\n3️⃣ Graphic Design"
            })
        }

        if (text === "menu") {
            await sock.sendMessage(sender, {
                text: "Karibu 👇\n1️⃣ Huduma\n2️⃣ Bei\n3️⃣ Mawasiliano"
            })
        }
    })
}

// Start bot
startBot()
