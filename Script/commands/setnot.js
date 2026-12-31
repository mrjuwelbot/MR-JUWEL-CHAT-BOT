// ╔══════════════════════════════════════╗
//   setnote — Messenger Note Setter
// ╚══════════════════════════════════════╝
const crypto = require("crypto");

const CREDIT = "乛 M𝆠፝֟R ཐི༏ཋྀ JU𝆠፝֟W𝆠፝֟ELꜛཐི༏ཋྀ࿐";
const CREDIT_HASH = "8f74924e81a157abaf089d90717e48a4949617a7379d20a2df567cb0ab0dad81";

const creditOk = (c) =>
  typeof c === "string" &&
  crypto.createHash("sha256").update(c, "utf8").digest("hex") === CREDIT_HASH;

module.exports.config = {
  name: "setnote",
  version: "2.0.0",
  hasPermssion: 2,
  credits: CREDIT,
  description: "বটের Messenger নোট সেট করে (শুধু অ্যাডমিন)",
  commandCategory: "admin",
  usages: "setnote <লেখা> | setnote (মেসেজে রিপ্লাই দিয়ে)",
  cooldowns: 10
};

const LINE = "━━━━━━━━━━━━━━━━━━━━";
const box = (title, body) =>
  "╔" + LINE + "╗\n" +
  "   " + title + "\n" +
  "╚" + LINE + "╝\n\n" +
  body + "\n\n" +
  LINE + "\n👑 Credits: " + CREDIT;

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID, messageReply } = event;
  const send = (t) => api.sendMessage(t, threadID, messageID);

  // শুধু কনফিগে থাকা বট অ্যাডমিন (ADMINBOT) চালাতে পারবে
  const admins = ((global.config && global.config.ADMINBOT) || []).map(String);
  if (!admins.includes(String(event.senderID))) {
    return send("⛔ এই কমান্ড শুধু বট অ্যাডমিন চালাতে পারবে।");
  }

  // ক্রেডিট লক: ক্রেডিট বদলানো হলে কমান্ড বন্ধ
  if (!creditOk(module.exports.config.credits)) {
    return send(
      "╔" + LINE + "╗\n" +
      "   ⛔ কমান্ড বন্ধ\n" +
      "╚" + LINE + "╝\n\n" +
      "ক্রেডিট পরিবর্তন করা হয়েছে, তাই এই কমান্ড আর কাজ করবে না।\n" +
      "আসল ক্রেডিট ফিরিয়ে দিলে আবার চালু হবে।"
    );
  }

  let text = args.join(" ").trim();
  if (!text && messageReply && messageReply.body) text = messageReply.body.trim();

  if (!text) {
    return send(box(
      "📝 𝗠𝗘𝗦𝗦𝗘𝗡𝗚𝗘𝗥 𝗡𝗢𝗧𝗘",
      "⚠️ লেখা দিন।\n\n" +
      "✏️ ব্যবহার:\n" +
      "  ➤ setnote আজ মন ভালো\n" +
      "  ➤ কোনো মেসেজে রিপ্লাই দিয়ে: setnote"
    ));
  }

  // Messenger নোটের সীমা প্রায় ৬০ অক্ষর
  const LIMIT = 60;
  const cut = text.length > LIMIT;
  if (cut) text = text.slice(0, LIMIT);

  if (!api.notes || typeof api.notes.create !== "function") {
    return send(box("📝 𝗠𝗘𝗦𝗦𝗘𝗡𝗚𝗘𝗥 𝗡𝗢𝗧𝗘", "❌ FCA-তে notes ফাংশন নেই।"));
  }

  const note = (txt, privacy) =>
    new Promise((resolve, reject) => {
      api.notes.create(txt, privacy, (err, res) => (err ? reject(err) : resolve(res)));
    });

  const errInfo = (e) => {
    try {
      const o = {};
      ["message", "summary", "description", "code", "path", "debug_info"].forEach((k) => {
        if (e && e[k]) o[k] = e[k];
      });
      return JSON.stringify(o).slice(0, 300);
    } catch (_) {
      return String((e && e.message) || e).slice(0, 300);
    }
  };

  const options = ["EVERYONE", "PUBLIC", "FRIENDS", "FRIENDS_ONLY"];
  const log = [];
  for (const priv of options) {
    try {
      await note(text, priv);
      return send(box(
        "📝 𝗠𝗘𝗦𝗦𝗘𝗡𝗚𝗘𝗥 𝗡𝗢𝗧𝗘",
        "✅ নোট সেট হয়েছে\n\n" +
        "📌 লেখা: " + text + "\n" +
        "🔓 Privacy: " + priv + "\n" +
        "⏳ মেয়াদ: ২৪ ঘণ্টা" +
        (cut ? "\n✂️ লেখা ৬০ অক্ষরে কাটা হয়েছে" : "")
      ));
    } catch (e) {
      log.push(priv + " → " + errInfo(e));
    }
  }
  return send(box(
    "📝 𝗠𝗘𝗦𝗦𝗘𝗡𝗚𝗘𝗥 𝗡𝗢𝗧𝗘",
    "❌ নোট দেওয়া যায়নি\n\n" + log.join("\n")
  ));
};
