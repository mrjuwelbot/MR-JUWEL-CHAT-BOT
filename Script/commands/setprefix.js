module.exports.config = {
  name: "setprefix",
  version: "2.0.0",
  hasPermssion: 2,
  credits: "乛 M𝆠፝֟R ཐི༏ཋྀ JU𝆠፝֟W𝆠፝֟ELꜛཐི༏ཋྀ࿐",
  description: "বটের প্রিফিক্স বদলায় (config.json)",
  commandCategory: "system",
  usages: "setprefix <চিহ্ন> | setprefix status | setprefix help",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args, Threads }) {
  const fs = require("fs");
  const path = require("path");
  const { threadID, messageID, senderID } = event;
  const credit = module.exports.config.credits;
  const send = (title, lines) => api.sendMessage(
    `╭───〔 ${title} 〕───⟡\n${lines.map(l => "│ " + l).join("\n")}\n╰───────────────⟡\n👑 ${credit}`,
    threadID, messageID
  );

  // শুধু config.json-এর বট অ্যাডমিন ও ডেভেলপার
  const admins = [...(global.config.ADMINBOT || []), ...(global.config.DEVELOPER || [])].map(String);
  if (!admins.includes(String(senderID))) return send("⛔ PREFIX", ["শুধু বট অ্যাডমিন চালাতে পারবে।"]);

  const next = String(args[0] || "");
  const old = global.config.PREFIX;

  if (!next || next === "help") return send("📖 SETPREFIX HELP", [
    `➤ ${old}setprefix !  (নতুন প্রিফিক্স)`,
    `➤ ${old}setprefix status  (এখনকার প্রিফিক্স)`
  ]);
  if (next === "status") return send("🔣 PREFIX", ["এখনকার প্রিফিক্স: " + old]);
  if (next === old) return send("ℹ️ PREFIX", [next + " প্রিফিক্সটা আগে থেকেই সেট আছে।"]);
  if (args.length > 1 || next.length > 3 || /[\p{L}\p{N}]/u.test(next)) {
    return send("⚠️ PREFIX", ["১-৩টা চিহ্ন দিন, যেমন ! . * $", "অক্ষর বা সংখ্যা দেওয়া যাবে না।"]);
  }

  try {
    const file = path.join(__dirname, "..", "..", "config.json");
    const raw = fs.readFileSync(file, "utf8");
    const re = /("PREFIX"\s*:\s*)"(?:[^"\\]|\\.)*"/;
    if (!re.test(raw)) return send("❌ PREFIX", ['config.json-এ "PREFIX" পাওয়া যায়নি।']);
    fs.writeFileSync(file, raw.replace(re, (m, key) => key + JSON.stringify(next)));
    global.config.PREFIX = next;

    // যেসব গ্রুপে পুরোনো প্রিফিক্স সেভ আছে, সেগুলোও আপডেট হবে
    for (const [tid, data] of global.data.threadData || []) {
      if (!data || data.PREFIX !== old) continue;
      data.PREFIX = next;
      await Threads.setData(tid, { data });
    }
    return send("✅ PREFIX CHANGED", ["পুরোনো: " + old, "নতুন: " + next, `উদাহরণ: ${next}help`]);
  } catch (e) {
    console.log("[setprefix]", e);
    return send("❌ PREFIX", ["বদলানো গেল না, কনসোল দেখুন।"]);
  }
};
