// بيانات أوامر بوت يامازاكي (يمكنك استبدال هذا الملف من زر التصدير في admin.html)
window.YAMAZAKI_DEFAULT_SETTINGS = {
  "siteName": "Yamazaki Commands",
  "botVersion": "v3.2.0 • JavaScript ESM",
  "prefix": ".",
  "heroTitle": "أوامر وإضافات بوت يامازاكي الجاهزة",
  "heroSubtitle": "مكتبة أوامر JavaScript (Baileys / NIXCODE) مرتبة وجاهزة للنسخ أو التحميل المباشر كملفات plugins/*.js."
};

window.YAMAZAKI_DEFAULT_COMMANDS = [
  {
    "id": "ymz-ping",
    "filename": "بنج.js",
    "title": "فحص سرعة استجابة البوت",
    "trigger": ".بنج",
    "aliases": [
      "بنج",
      "ping"
    ],
    "category": "الأدوات",
    "description": "يعرض سرعة الاستجابة (ms)، استهلاك الذاكرة، مدة التشغيل، وإصدار نواة NIXCODE وعدد الإضافات المحمّلة.",
    "usage": ".بنج  أو  .ping",
    "cooldown": 3,
    "perms": {
      "group": false,
      "admin": false,
      "botAdmin": false,
      "owner": false
    },
    "status": "published",
    "featured": true,
    "isNew": false,
    "copies": 184,
    "updatedAt": "2026-12-10",
    "code": "let handler = async (m, { conn, Core, usedPrefix }) => {\n  const start = Date.now()\n  await m.react('⚡').catch(() => {})\n  const latency = Math.max(1, Date.now() - start)\n  const memMB = (process.memoryUsage().rss / 1024 / 1024).toFixed(1)\n  const uptimeSec = Math.floor(process.uptime())\n\n  try {\n    return await conn.sendRich(m.chat, (rich) => {\n      rich\n        .setTitle(`⚡ ${global.botname} Diagnostics`)\n        .addText('حالة النظام والاتصال المباشر بنواة **NIXCODE**')\n        .addTable([\n          ['المؤشر', 'القيمة'],\n          ['سرعة الاستجابة', `${latency} ms`],\n          ['الذاكرة (RSS)', `${memMB} MB`],\n          ['مدة التشغيل', `${uptimeSec}s`],\n          ['إصدار NIXCODE', `v${Core.nix.VERSION}`],\n          ['الإضافات المحملة', `${Object.keys(global.plugins || {}).length}`]\n        ])\n        .addSuggest([`${usedPrefix}اوامر`, `${usedPrefix}العاب`])\n    }, { quoted: m.fakeObj })\n  } catch {\n    return conn.reply(\n      m.chat,\n      `⚡ *Pong!* (${latency}ms)\\n• الذاكرة: *${memMB} MB*\\n• NIXCODE: *v${Core.nix.VERSION}*`,\n      m\n    )\n  }\n}\n\nhandler.help = ['بنج']\nhandler.tags = ['main', 'tools']\nhandler.command = ['بنج', 'ping']\nhandler.cooldown = 3\n\nexport default handler"
  },
  {
    "id": "ymz-kick",
    "filename": "طرد.js",
    "title": "طرد عضو من المجموعة",
    "trigger": ".طرد",
    "aliases": [
      "طرد",
      "kick"
    ],
    "category": "إدارة المجموعات",
    "description": "يطرد العضو المحدد بالمنشن أو الرد على رسالته مع حماية مطوري البوت من الطرد.",
    "usage": ".طرد @العضو  أو الرد على رسالته بـ .طرد",
    "cooldown": 3,
    "perms": {
      "group": true,
      "admin": true,
      "botAdmin": true,
      "owner": false
    },
    "status": "published",
    "featured": false,
    "isNew": false,
    "copies": 139,
    "updatedAt": "2026-12-08",
    "code": "let handler = async (m, { conn, args, Core }) => {\n  const target = m.mentionedJid?.[0] || m.quoted?.sender || (args[0] ? `${args[0].replace(/\\D/g, '')}@s.whatsapp.net` : null)\n  if (!target || target.startsWith('@')) {\n    return conn.reply(m.chat, '📌 منشن العضو أو رد على رسالته لطرده من المجموعة.', m)\n  }\n\n  if (Core.owner.isOwner(target, conn)) {\n    return conn.reply(m.chat, '🛡️ لا يمكن طرد مطور البوت.', m)\n  }\n\n  await conn.groupParticipantsUpdate(m.chat, [target], 'remove')\n  return conn.reply(m.chat, `🚪 تم طرد @${target.split('@')[0]} من المجموعة.`, m, { mentions: [target] })\n}\n\nhandler.help = ['طرد']\nhandler.tags = ['group']\nhandler.command = ['طرد', 'kick']\nhandler.group = true\nhandler.admin = true\nhandler.botAdmin = true\n\nexport default handler"
  },
  {
    "id": "ymz-warn",
    "filename": "انذار.js",
    "title": "نظام الإنذارات والطرد التلقائي",
    "trigger": ".انذار",
    "aliases": [
      "انذار",
      "تحذير",
      "warn",
      "حذف_انذار",
      "unwarn"
    ],
    "category": "إدارة المجموعات",
    "description": "يوجّه إنذاراً للعضو ويحفظ العدد في قاعدة البيانات، وعند الوصول إلى 3/3 إنذارات يتم طرده تلقائياً.",
    "usage": ".انذار @العضو  |  .حذف_انذار @العضو",
    "cooldown": 2,
    "perms": {
      "group": true,
      "admin": true,
      "botAdmin": false,
      "owner": false
    },
    "status": "published",
    "featured": true,
    "isNew": false,
    "copies": 162,
    "updatedAt": "2026-12-09",
    "code": "import { ensureUser } from '../core/database.js'\n\nlet handler = async (m, { conn, command, args, isBotAdmin, Core }) => {\n  const target = m.mentionedJid?.[0] || m.quoted?.sender || (args[0] ? `${args[0].replace(/\\D/g, '')}@s.whatsapp.net` : null)\n  if (!target || target.startsWith('@')) {\n    return conn.reply(m.chat, '📌 منشن العضو أو رد على رسالته.', m)\n  }\n\n  const targetUser = Core.db?.ensureUser?.(target) || ensureUser(target)\n\n  if (['حذف_انذار', 'الغاء_انذار', 'unwarn'].includes(command)) {\n    targetUser.warn = Math.max(0, (targetUser.warn || 0) - 1)\n    Core.db.write?.()\n    return conn.reply(m.chat, `✅ تم تقليل إنذارات @${target.split('@')[0]}.\\nالإنذارات الحالية: *${targetUser.warn}/3*`, m, { mentions: [target] })\n  }\n\n  if (Core.owner.isOwner(target, conn)) {\n    return conn.reply(m.chat, '🛡️ لا يمكن إنذار مطور البوت.', m)\n  }\n\n  targetUser.warn = (targetUser.warn || 0) + 1\n  Core.db.write?.()\n\n  if (targetUser.warn >= 3) {\n    targetUser.warn = 0\n    Core.db.write?.()\n    await conn.reply(m.chat, `⚠️ وصل @${target.split('@')[0]} إلى *3/3 إنذارات* وسيتم طرده!`, m, { mentions: [target] })\n    if (isBotAdmin) {\n      await conn.groupParticipantsUpdate(m.chat, [target], 'remove').catch(() => {})\n    }\n    return\n  }\n\n  return conn.reply(m.chat, `⚠️ تم توجيه إنذار إلى @${target.split('@')[0]}.\\nالإنذارات: *${targetUser.warn}/3*`, m, { mentions: [target] })\n}\n\nhandler.help = ['انذار', 'حذف_انذار']\nhandler.tags = ['group']\nhandler.command = ['انذار', 'تحذير', 'warn', 'حذف_انذار', 'الغاء_انذار', 'unwarn']\nhandler.group = true\nhandler.admin = true\n\nexport default handler"
  },
  {
    "id": "ymz-enable",
    "filename": "تفعيل-الجروب.js",
    "title": "إعدادات حماية المجموعة بالأزرار",
    "trigger": ".تفعيل",
    "aliases": [
      "تفعيل",
      "تعطيل",
      "enable",
      "disable"
    ],
    "category": "الحماية",
    "description": "لوحة أزرار تفاعلية لتفعيل أو تعطيل مضاد الروابط، مضاد البوتات، الترحيب، والردود التلقائية داخل المجموعة.",
    "usage": ".تفعيل  |  .تفعيل روابط  |  .تعطيل ترحيب",
    "cooldown": 3,
    "perms": {
      "group": true,
      "admin": true,
      "botAdmin": false,
      "owner": false
    },
    "status": "published",
    "featured": false,
    "isNew": true,
    "copies": 128,
    "updatedAt": "2026-12-08",
    "code": "let handler = async (m, { conn, args, command, usedPrefix, chat, Core }) => {\n  const enable = command === 'تفعيل' || command === 'enable'\n  const feature = (args[0] || '').toLowerCase()\n\n  if (!feature) {\n    return conn.sendButtons(m.chat, {\n      title: '🛡️ إعدادات المجموعة',\n      body: `• مضاد الروابط: *${chat.antiLink ? 'مفعل ✅' : 'معطل ❌'}*\\n• مضاد البوتات: *${chat.antiBot ? 'مفعل ✅' : 'معطل ❌'}*\\n• الترحيب: *${chat.welcome !== false ? 'مفعل ✅' : 'معطل ❌'}*\\n• الردود التلقائية: *${chat.autoReply !== false ? 'مفعلة ✅' : 'معطلة ❌'}*`,\n      footer: 'اختر من الأزرار لتبديل الإعداد:',\n      quoted: m.fakeObj,\n      buttons: [\n        {\n          type: 'reply',\n          text: chat.antiLink ? '❌ تعطيل الروابط' : '✅ تفعيل الروابط',\n          id: `${usedPrefix}${chat.antiLink ? 'تعطيل' : 'تفعيل'} روابط`\n        },\n        {\n          type: 'reply',\n          text: chat.welcome !== false ? '❌ تعطيل الترحيب' : '✅ تفعيل الترحيب',\n          id: `${usedPrefix}${chat.welcome !== false ? 'تعطيل' : 'تفعيل'} ترحيب`\n        },\n        {\n          type: 'reply',\n          text: chat.antiBot ? '❌ تعطيل مانع البوتات' : '✅ تفعيل مانع البوتات',\n          id: `${usedPrefix}${chat.antiBot ? 'تعطيل' : 'تفعيل'} بوتات`\n        }\n      ]\n    })\n  }\n\n  if (['روابط', 'مضاد_روابط', 'antilink'].includes(feature)) {\n    chat.antiLink = enable\n    Core.db.write?.()\n    return conn.reply(m.chat, `🛡️ تم *${enable ? 'تفعيل' : 'تعطيل'}* مضاد الروابط في هذه المجموعة.`, m)\n  }\n  if (['ترحيب', 'welcome'].includes(feature)) {\n    chat.welcome = enable\n    Core.db.write?.()\n    return conn.reply(m.chat, `👋 تم *${enable ? 'تفعيل' : 'تعطيل'}* رسائل الترحيب والمغادرة.`, m)\n  }\n  if (['ردود', 'autoreply'].includes(feature)) {\n    chat.autoReply = enable\n    Core.db.write?.()\n    return conn.reply(m.chat, `💬 تم *${enable ? 'تفعيل' : 'تعطيل'}* الردود التلقائية في هذه المجموعة.`, m)\n  }\n  if (['بوتات', 'مضاد_بوتات', 'antibot'].includes(feature)) {\n    chat.antiBot = enable\n    Core.db.write?.()\n    return conn.reply(m.chat, `🤖 تم *${enable ? 'تفعيل' : 'تعطيل'}* مانع البوتات في هذه المجموعة.`, m)\n  }\n\n  return conn.reply(m.chat, `⚠️ الميزة غير معروفة. المتاح: \\`روابط\\`، \\`ترحيب\\`، \\`ردود\\`، \\`بوتات\\``, m)\n}\n\nhandler.help = ['تفعيل', 'تعطيل']\nhandler.tags = ['group']\nhandler.command = ['تفعيل', 'تعطيل', 'enable', 'disable']\nhandler.group = true\nhandler.admin = true\n\nexport default handler"
  },
  {
    "id": "ymz-translate",
    "filename": "ترجمة.js",
    "title": "ترجمة النصوص مع زر نسخ",
    "trigger": ".ترجمة",
    "aliases": [
      "ترجمة",
      "ترجم",
      "tr",
      "translate"
    ],
    "category": "الأدوات",
    "description": "يترجم النصوص أو الرسائل المُقتبسة لأي لغة مع واجهة أزرار تتيح نسخ النص المترجم مباشرة.",
    "usage": ".ترجمة النص  |  .ترجمة en مرحباً",
    "cooldown": 3,
    "perms": {
      "group": false,
      "admin": false,
      "botAdmin": false,
      "owner": false
    },
    "status": "published",
    "featured": false,
    "isNew": false,
    "copies": 115,
    "updatedAt": "2026-12-10",
    "code": "import axios from 'axios'\nimport { translate } from '@vitalets/google-translate-api'\n\nlet handler = async (m, { conn, args, text, usedPrefix, command }) => {\n  let lang = 'ar'\n  let content = text\n\n  if (args.length && /^[a-z]{2}(-[A-Z]{2})?$/i.test(args[0])) {\n    lang = args[0].toLowerCase()\n    content = args.slice(1).join(' ')\n  }\n\n  if (!content && m.quoted?.text) {\n    content = m.quoted.text\n  }\n\n  if (!content) {\n    return conn.reply(\n      m.chat,\n      `📌 *الاستخدام:*\\n• *${usedPrefix}${command} <النص>* (للترجمة للعربية)\\n• *${usedPrefix}${command} en <النص>* (للترجمة للإنجليزية)\\n• أو قم بالرد على رسالة بأمر *${usedPrefix}${command}*`,\n      m\n    )\n  }\n\n  await m.react('🌐').catch(() => {})\n  try {\n    let translatedText = ''\n    try {\n      const res = await translate(content, { to: lang })\n      translatedText = res?.text || ''\n    } catch {\n      const gRes = await axios.get('https://translate.googleapis.com/translate_a/single', {\n        params: { client: 'gtx', sl: 'auto', tl: lang, dt: 't', q: content },\n        timeout: 10000\n      })\n      translatedText = gRes.data?.[0]?.map((x) => x?.[0]).filter(Boolean).join('') || ''\n    }\n\n    if (!translatedText) throw new Error('لم يتم إرجاع نص مترجم')\n\n    return conn.sendButtons(m.chat, {\n      title: `🌐 الترجمة (${lang.toUpperCase()})`,\n      body: translatedText,\n      footer: global.botname,\n      quoted: m.fakeObj || m,\n      buttons: [{ type: 'copy', text: '📋 نسخ الترجمة', copy: translatedText }]\n    })\n  } catch (err) {\n    return conn.reply(m.chat, `❌ تعذرت الترجمة: ${err.message}`, m)\n  }\n}\n\nhandler.help = ['ترجمة']\nhandler.tags = ['tools']\nhandler.command = ['ترجمة', 'ترجم', 'tr', 'translate']\nhandler.cooldown = 3\n\nexport default handler"
  },
  {
    "id": "ymz-ayah",
    "filename": "آية.js",
    "title": "جلب آية قرآنية مع التفسير",
    "trigger": ".آية",
    "aliases": [
      "آية",
      "اية",
      "تفسير",
      "ayah"
    ],
    "category": "الديني",
    "description": "يعرض آية قرآنية عشوائية أو محددة بصيغة (سورة:آية) مع التفسير الميسر.",
    "usage": ".آية  |  .آية 2:255",
    "cooldown": 4,
    "perms": {
      "group": false,
      "admin": false,
      "botAdmin": false,
      "owner": false
    },
    "status": "published",
    "featured": false,
    "isNew": false,
    "copies": 96,
    "updatedAt": "2026-12-10",
    "code": "import axios from 'axios'\n\nlet handler = async (m, { conn, text, usedPrefix, command }) => {\n  await m.react('📖').catch(() => {})\n  try {\n    let ref = text?.trim()\n    if (!ref || !/^\\d+:\\d+$/.test(ref)) {\n      const randomAyah = Math.floor(Math.random() * 6236) + 1\n      ref = String(randomAyah)\n    }\n\n    const [ayahRes, tafsirRes] = await Promise.all([\n      axios.get(`https://api.alquran.cloud/v1/ayah/${ref}/quran-uthmani`, { timeout: 10000 }),\n      axios.get(`https://api.alquran.cloud/v1/ayah/${ref}/ar.muyassar`, { timeout: 10000 }).catch(() => null)\n    ])\n\n    const ayah = ayahRes.data?.data\n    if (!ayah?.text) throw new Error('لم يتم العثور على الآية المطلوبة')\n\n    const tafsir = tafsirRes?.data?.data?.text || ''\n    const surahName = ayah.surah?.name || ''\n    const numInSurah = ayah.numberInSurah || ''\n\n    const out = [\n      `📖 *${surahName} — آية ${numInSurah}*`,\n      `────────────────────`,\n      `﴿ ${ayah.text} ﴾`,\n      tafsir ? `\\n📝 *التفسير الميسر:*\\n${tafsir}` : '',\n      `\\n💡 لطلب آية محددة: *${usedPrefix}${command} 2:255*`\n    ]\n      .filter(Boolean)\n      .join('\\n')\n\n    return conn.reply(m.chat, out, m)\n  } catch (err) {\n    await m.react('❌').catch(() => {})\n    return conn.reply(m.chat, `❌ تعذر جلب الآية: ${err.message}`, m)\n  }\n}\n\nhandler.help = ['آية [سورة:آية]']\nhandler.tags = ['religion']\nhandler.command = ['آية', 'اية', 'تفسير', 'ayah']\nhandler.cooldown = 4\n\nexport default handler"
  },
  {
    "id": "ymz-ai",
    "filename": "ذكاء.js",
    "title": "مساعد الذكاء الاصطناعي والبحث",
    "trigger": ".ذكاء",
    "aliases": [
      "ذكاء",
      "ai",
      "cloudai",
      "اسال"
    ],
    "category": "الذكاء الاصطناعي",
    "description": "يجيب على أسئلة المستخدمين بالعربية عبر واجهة Cloud AI مع دعم البحث الحي والرد على الرسائل.",
    "usage": ".ذكاء سؤالك هنا",
    "cooldown": 4,
    "perms": {
      "group": false,
      "admin": false,
      "botAdmin": false,
      "owner": false
    },
    "status": "published",
    "featured": false,
    "isNew": true,
    "copies": 173,
    "updatedAt": "2026-12-10",
    "code": "import { askAiWithFallback } from '../core/apiClient.js'\n\nconst API_URL = 'https://api.nezuko-wa.web.id/api/ai/cloud-ai'\n\nlet handler = async (m, { conn, text, usedPrefix, command }) => {\n  const prompt = text?.trim() || m.quoted?.text?.trim()\n  if (!prompt) {\n    return conn.reply(m.chat, `📌 اكتب سؤالك للبحث الذكي:\\n*${usedPrefix}${command} آخر أخبار التقنية اليوم*`, m)\n  }\n\n  await m.react('⏳').catch(() => {})\n  try {\n    const reply = await askAiWithFallback({\n      endpoint: API_URL,\n      method: 'GET',\n      params: { prompt, webSearch: 'true', chatId: m.sender },\n      prompt,\n      systemRole: 'أنت مساعد ذكي ومفيد تجيب بالعربية بوضوح وإيجاز.'\n    })\n    await m.react('✅').catch(() => {})\n    return conn.reply(m.chat, `☁️ *Cloud AI:*\\n\\n${reply}`, m)\n  } catch (err) {\n    await m.react('❌').catch(() => {})\n    return conn.reply(m.chat, `❌ تعذر الحصول على رد: ${err.message}`, m)\n  }\n}\n\nhandler.help = ['ذكاء']\nhandler.tags = ['ai']\nhandler.command = ['ذكاء', 'ai', 'cloudai', 'اسال']\nhandler.cooldown = 4\n\nexport default handler"
  },
  {
    "id": "ymz-server",
    "filename": "سيرفر.js",
    "title": "إحصائيات أداء السيرفر",
    "trigger": ".سيرفر",
    "aliases": [
      "سيرفر",
      "server",
      "الحالة"
    ],
    "category": "المطور",
    "description": "يعرض حالة النظام، عدد الأنوية، استهلاك RAM، مدة التشغيل، وإجمالي الرسائل والأوامر المنفذة.",
    "usage": ".سيرفر (خاص بالمطورين)",
    "cooldown": 3,
    "perms": {
      "group": false,
      "admin": false,
      "botAdmin": false,
      "owner": true
    },
    "status": "draft",
    "featured": false,
    "isNew": false,
    "copies": 24,
    "updatedAt": "2026-12-09",
    "code": "import os from 'os'\n\nlet handler = async (m, { conn, usedPrefix }) => {\n  const mem = process.memoryUsage()\n  const rssMB = (mem.rss / 1024 / 1024).toFixed(1)\n  const heapMB = (mem.heapUsed / 1024 / 1024).toFixed(1)\n  const totalMemGB = (os.totalmem() / 1024 / 1024 / 1024).toFixed(2)\n  const freeMemGB = (os.freemem() / 1024 / 1024 / 1024).toFixed(2)\n  const uptimeMins = Math.floor(process.uptime() / 60)\n  const hrs = Math.floor(uptimeMins / 60)\n  const mins = uptimeMins % 60\n  const stats = global.db?.data?.stats || {}\n\n  try {\n    return await conn.sendRich(m.chat, (rich) => {\n      rich\n        .setTitle(`🖥️ إحصائيات سيرفر ${global.botname}`)\n        .addText('بيانات الأداء والموارد المباشرة:')\n        .addTable([\n          ['المورد', 'الحالة'],\n          ['النظام', `${os.platform()} (${os.arch()})`],\n          ['المعالج', `${os.cpus().length} Cores`],\n          ['ذاكرة البوت (RSS)', `${rssMB} MB (Heap: ${heapMB} MB)`],\n          ['ذاكرة السيرفر', `${freeMemGB} GB متاح / ${totalMemGB} GB`],\n          ['مدة التشغيل', `${hrs}س ${mins}د`],\n          ['الرسائل المعالجة', `${stats.messagesProcessed || 0}`],\n          ['الأوامر المنفذة', `${stats.commandsExecuted || 0}`],\n          ['البلوقنات', `${Object.keys(global.plugins || {}).length}`]\n        ])\n        .addSuggest([`${usedPrefix}بنج`, `${usedPrefix}اونر`])\n    }, { quoted: m.fakeObj })\n  } catch {\n    return conn.reply(\n      m.chat,\n      [\n        `🖥️ *إحصائيات سيرفر ${global.botname}*`,\n        `• النظام: *${os.platform()} (${os.arch()})*`,\n        `• ذاكرة البوت: *${rssMB} MB*`,\n        `• ذاكرة السيرفر: *${freeMemGB} / ${totalMemGB} GB*`,\n        `• مدة التشغيل: *${hrs}س ${mins}د*`,\n        `• الرسائل: *${stats.messagesProcessed || 0}* | الأوامر: *${stats.commandsExecuted || 0}*`\n      ].join('\\n'),\n      m\n    )\n  }\n}\n\nhandler.help = ['سيرفر']\nhandler.tags = ['owner', 'tools']\nhandler.command = ['سيرفر', 'server', 'الحالة']\nhandler.owner = true\n\nexport default handler"
  }
];
