const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const axios = require('axios');
const yts = require('yt-search');
const ytdl = require('@distube/ytdl-core');
const fs = require('fs');

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: { headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] }
});

client.on('qr', (qr) => {
    qrcode.generate(qr, { small: true });
    console.log('ESCANEA EL QR CON EL WHATSAPP DE LUXOR');
});

client.on('ready', () => {
    console.log('LUXOR ESTÁ EN LÍNEA 👑');
});

client.on('group_join', async (notification) => {
    const chat = await notification.getChat();
    chat.sendMessage(`¡Bienvenido/a! 🎉\nSoy *LUXOR* 👑 el bot de Onyxs.\nEscribe *!menu* para ver todo lo que hago.`);
});

client.on('group_leave', async (notification) => {
    const chat = await notification.getChat();
    chat.sendMessage(`Se salió uno, ni modo 😢 LUXOR lo va a extrañar... o no.`);
});

const groserias = ['pendejo', 'verga', 'chingar', 'puto', 'mierda', 'cabron', 'puta'];
let usuariosSpam = {};
let colaMusica = {};

client.on('message', async (msg) => {
    if (msg.fromMe) return;
    const chat = await msg.getChat();
    const texto = msg.body.toLowerCase().trim();
    const textoOriginal = msg.body.trim();
    const autor = msg.author || msg.from;
    const contacto = await msg.getContact().catch(() => null);
    const nombre = contacto ? (contacto.pushname || 'we') : 'we';

    if (chat.isGroup) {
        for (let palabra of groserias) {
            if (texto.includes(palabra)) {
                msg.reply(`⚠️ *LUXOR:* Oye ${nombre}, sin groserías aquí 👑`);
                return;
            }
        }
        if (!usuariosSpam[autor]) usuariosSpam[autor] = [];
        usuariosSpam[autor].push(Date.now());
        usuariosSpam[autor] = usuariosSpam[autor].filter(t => Date.now() - t < 10000);
        if (usuariosSpam[autor].length > 5) {
            msg.reply(`🚫 *LUXOR:* Tranquilo ${nombre}, no hagas spam.`);
            usuariosSpam[autor] = [];
            return;
        }
    }

    if (texto === '!menu' || texto === '.menu' || texto === '!luxor' || texto === '!ayuda' || texto === '.ayuda') {
        msg.reply(`*👑 MENÚ DE LUXOR - TODO 👑*\n\n*GRUPO:*\n*!reglas* - Reglas\n*!todos* - Menciona a todos\n*!info* - Info del grupo\n*!admins* - Menciona admins\n\n*MÚSICA:*\n*.play + nombre* - Busca y manda rola\n*.play2 + nombre* - Agrega a la cola\n*.cola* - Ver cola\n*.skip* - Siguiente rola\n*.stop* - Parar\n\n*DIVERSIÓN:*\n*!meme* - Meme\n*!chiste* - Chiste\n*!dado* - Dado\n*!moneda* - Cara o cruz\n*!8ball + pregunta* - Bola mágica\n*!amor* - % amor\n*!gay* - % gay 😂\n*!ship* - Compatibilidad\n*!ruleta* - Ruleta\n*!adivina* - Adivina número\n\n*UTILIDAD:*\n*!sticker* - Foto a sticker\n*!hora* - Hora Querétaro\n*!google + algo* - Buscar`);
        return;
    }
    if (texto === '!reglas') { msg.reply(`📋 *REGLAS* 👑\n1. Respeto\n2. No spam\n3. No porno\n4. No groserías\n5. Diviértete`); return; }
    if (texto === '!todos') {
        if (!chat.isGroup) return msg.reply('Solo en grupos');
        let text = '👑 *LUXOR LOS LLAMA A TODOS* 👑\n\n';
        let mentions = [];
        for (let p of chat.participants) { mentions.push(p.id._serialized); text += `@${p.id.user} `; }
        chat.sendMessage(text, { mentions });
        return;
    }
    if (texto === '!admins') {
        if (!chat.isGroup) return;
        let text = '👑 *ADMINS* 👑\n'; let mentions = [];
        for (let p of chat.participants) { if (p.isAdmin) { mentions.push(p.id._serialized); text += `@${p.id.user} `; } }
        chat.sendMessage(text, { mentions });
        return;
    }
    if (texto === '!info') { msg.reply(`*INFO*\nGrupo: ${chat.name}\nMiembros: ${chat.isGroup ? chat.participants.length : '1'}\nBot: LUXOR by Onyxs 👑`); return; }
    if (texto === '!chiste') {
        const chistes = ['¿Qué le dice un jaguar a otro? Jaguar you 😂', '¿Por qué el mar no se seca? Porque no tiene toalla 🤣', '¿Qué hace una abeja en el gym? ¡Zum-ba! 🐝', 'Onyxs anda programando bots en vez de dormir 😂'];
        msg.reply(chistes[Math.floor(Math.random() * chistes.length)]);
        return;
    }
    if (texto === '!dado') { msg.reply(`🎲 ${nombre}, te salió un *${Math.floor(Math.random() * 6) + 1}*`); return; }
    if (texto === '!moneda') { msg.reply(`🪙 Salió: *${Math.random() > 0.5 ? 'CARA' : 'CRUZ'}*`); return; }
    if (texto.startsWith('!8ball')) {
        const r = ['Sí, sin duda', 'Nel, ni de pedo', 'Tal vez', 'Obvio que sí', 'Mejor no', '100% sí 👑'];
        msg.reply(`🎱 *LUXOR dice:* ${r[Math.floor(Math.random() * r.length)]}`);
        return;
    }
    if (texto.startsWith('!amor')) { msg.reply(`❤️ El amor es del *${Math.floor(Math.random() * 101)}%*`); return; }
    if (texto.startsWith('!gay')) { msg.reply(`🌈 LUXOR detecta *${Math.floor(Math.random() * 101)}%* gay 😂 es coto.`); return; }
    if (texto.startsWith('!ship')) { msg.reply(`💘 Compatibilidad: *${Math.floor(Math.random() * 101)}%* ¡Hagan boda!`); return; }
    if (texto === '!ruleta') {
        const muere = Math.random() < 0.2;
        msg.reply(muere ? `💥 ¡PUM! ${nombre} perdió 😂` : `😅 ¡Zafaste ${nombre}! Sigues vivo.`);
        return;
    }
    if (texto === '!adivina') { msg.reply(`🎲 Pensé un número del 1 al 10... Era el *${Math.floor(Math.random() * 10) + 1}*. ¿Le atinaste?`); return; }
    if (texto === '!hora') { msg.reply(`🕐 Son las: ${new Date().toLocaleTimeString('es-MX', { timeZone: 'America/Mexico_City' })} en Querétaro`); return; }
    if (texto.startsWith('!google')) {
        const q = textoOriginal.slice(7).trim();
        if (!q) return msg.reply('Escribe: !google tacos Querétaro');
        msg.reply(`🔎 Aquí está: https://www.google.com/search?q=${encodeURIComponent(q)}`);
        return;
    }
    if (texto === '!meme') {
        try {
            const res = await axios.get('https://meme-api.com/gimme');
            const media = await MessageMedia.fromUrl(res.data.url);
            chat.sendMessage(media, { caption: '😂 Meme cortesía de LUXOR' });
        } catch { msg.reply('No pude traer meme ahorita'); }
        return;
    }
    if (msg.hasMedia && texto === '!sticker') {
        const media = await msg.downloadMedia();
        chat.sendMessage(media, { sendMediaAsSticker: true, stickerName: 'LUXOR', stickerAuthor: 'By Onyxs' });
        return;
    }
    if (texto.startsWith('.play') || texto.startsWith('!play')) {
        const busqueda = textoOriginal.slice(5).trim();
        if (!busqueda) return msg.reply('👑 Escribe: *.play Junior H - Y Lloro*');
        await msg.reply(`🔎 Va, *${nombre}*, buscando: *${busqueda}*... 👑`);
        try {
            const r = await yts(busqueda);
            const video = r.videos[0];
            if (!video) return msg.reply('No encontré esa rola.');
            await chat.sendMessage(`🎵 *${video.title}*\n👤 ${video.author.name}\n⏱️ ${video.timestamp}\n🔗 ${video.url}\n\nPedido por @${contacto.id.user}`, { mentions: [contacto.id._serialized] });
            const filePath = `./temp-${Date.now()}.mp3`;
            const stream = ytdl(video.url, { filter: 'audioonly', quality: 'highestaudio' });
            const ws = fs.createWriteStream(filePath);
            stream.pipe(ws);
            ws.on('finish', async () => {
                const audio = MessageMedia.fromFilePath(filePath);
                await chat.sendMessage(audio, { caption: `🎧 Para ti, ${nombre} 👑 - LUXOR` });
                try { fs.unlinkSync(filePath); } catch {}
            });
        } catch (e) { console.log(e); msg.reply('Se trabó, intenta de nuevo.'); }
        return;
    }
    if (texto.startsWith('.play2')) {
        const busqueda = textoOriginal.slice(6).trim();
        if (!colaMusica[chat.id._serialized]) colaMusica[chat.id._serialized] = [];
        colaMusica[chat.id._serialized].push({ cancion: busqueda, quien: nombre });
        msg.reply(`✅ Agregado: *${busqueda}* por ${nombre}`);
        return;
    }
    if (texto === '.cola') {
        const cola = colaMusica[chat.id._serialized] || [];
        if (cola.length === 0) return msg.reply('Cola vacía. Agrega con *.play2 + rola*');
        let txt = '🎶 *COLA DE LUXOR* 🎶\n\n';
        cola.forEach((c, i) => txt += `${i + 1}. ${c.cancion} - ${c.quien}\n`);
        msg.reply(txt);
        return;
    }
    if (texto === '.skip') {
        const cola = colaMusica[chat.id._serialized] || [];
        if (cola.length === 0) return msg.reply('No hay nada en la cola.');
        const sig = cola.shift();
        msg.reply(`⏭️ Siguiente: *${sig.cancion}* pedido por ${sig.quien}\nEscribe *.play ${sig.cancion}*`);
        return;
    }
    if (texto === '.stop' || texto === '!stop') { colaMusica[chat.id._serialized] = []; msg.reply('🛑 Cola borrada 👑'); return; }
});

client.initialize();
