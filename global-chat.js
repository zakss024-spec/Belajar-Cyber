(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const list = $("chat-messages");
  const form = $("global-chat-form");
  if (!list || !form) return;
  const feedback = $("chat-feedback");
  const status = $("chat-connection");
  const count = $("chat-count");
  const send = $("chat-send");
  let client = null;
  let channel = null;
  let messages = new Map();
  let sending = false;

  function setStatus(label, message) {
    status.textContent = label;
    feedback.textContent = message;
  }
  function empty(message) {
    list.replaceChildren();
    const node = document.createElement("div");
    node.className = "chat-empty";
    const strong = document.createElement("strong");
    strong.textContent = "Belum ada pesan.";
    const span = document.createElement("span");
    span.textContent = message;
    node.append(strong, span);
    list.append(node);
  }
  function safeTime(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleTimeString("id-ID", {hour:"2-digit", minute:"2-digit"});
  }
  function render() {
    const rows = [...messages.values()].sort((a,b) => new Date(a.created_at)-new Date(b.created_at));
    count.textContent = rows.length + " pesan";
    list.replaceChildren();
    if (!rows.length) {
      empty("Jadilah yang pertama memulai diskusi yang bermanfaat.");
      return;
    }
    rows.forEach(row => {
      const article = document.createElement("article");
      article.className = "chat-message";
      article.dataset.messageId = row.id;
      const head = document.createElement("div");
      head.className = "chat-message-head";
      const name = document.createElement("span");
      name.className = "chat-message-name";
      name.textContent = row.nickname;
      const time = document.createElement("time");
      time.className = "chat-message-time";
      time.textContent = safeTime(row.created_at);
      head.append(name, time);
      const report = document.createElement("button");
      report.className = "chat-report";
      report.type = "button";
      report.textContent = "LAPORKAN";
      report.setAttribute("aria-label", "Laporkan pesan dari " + row.nickname);
      report.addEventListener("click", () => reportMessage(row.id, report));
      const body = document.createElement("div");
      body.className = "chat-message-body";
      body.textContent = row.body;
      article.append(head, report, body);
      list.append(article);
    });
  }
  async function reportMessage(messageId, button) {
    if (!client) return;
    const reason = window.prompt("Alasan laporan (spam, pelecehan, data pribadi, atau lainnya):");
    if (!reason || !reason.trim()) return;
    button.disabled = true;
    const {error} = await client.from("global_chat_reports").insert({
      message_id: messageId,
      reporter_id: (await client.auth.getUser()).data.user?.id,
      reason: reason.trim().slice(0,120)
    });
    button.disabled = false;
    feedback.textContent = error ? "Laporan gagal dikirim. Coba lagi nanti." : "Laporan terkirim. Terima kasih membantu menjaga ruang ini.";
  }
  async function connect() {
    const url = window.BC_SUPABASE_URL || "";
    const key = window.BC_SUPABASE_PUBLISHABLE_KEY || "";
    if (!url || !key || !window.supabase?.createClient) {
      send.disabled = true;
      setStatus("CHAT BELUM TERHUBUNG", "Backend chat belum disiapkan. Isi supabase-config.js dan jalankan schema SQL.");
      return;
    }
    try {
      client = window.supabase.createClient(url, key, {
        auth: {persistSession:true, autoRefreshToken:true, detectSessionInUrl:false}
      });
      const {data:sessionData} = await client.auth.getSession();
      if (!sessionData.session) {
        const {error:authError} = await client.auth.signInAnonymously();
        if (authError) throw authError;
      }
      const {data, error} = await client.from("global_chat_messages")
        .select("id,nickname,body,created_at")
        .order("created_at", {ascending:false})
        .limit(50);
      if (error) throw error;
      (data || []).reverse().forEach(row => messages.set(row.id,row));
      render();
      channel = client.channel("belajar-cyber-global-chat")
        .on("postgres_changes", {event:"INSERT",schema:"public",table:"global_chat_messages"}, payload => {
          if (payload.new?.id) {
            messages.set(payload.new.id,payload.new);
            const all = [...messages.values()].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)).slice(0,50);
            messages = new Map(all.map(row=>[row.id,row]));
            render();
            list.scrollTop = list.scrollHeight;
          }
        }).subscribe((state) => {
          if (state === "SUBSCRIBED") setStatus("TERHUBUNG / GLOBAL", "Gunakan chat dengan sopan. Pesan tersimpan di database global.");
          else if (state === "CHANNEL_ERROR" || state === "TIMED_OUT") setStatus("KONEKSI TERGANGGU", "Realtime terputus. Muat ulang halaman untuk mencoba lagi.");
        });
      send.disabled = false;
    } catch (error) {
      send.disabled = true;
      setStatus("CHAT GAGAL TERHUBUNG", "Periksa konfigurasi Supabase, Anonymous Sign-ins, RLS, dan Realtime. " + (error?.message || ""));
    }
  }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!client || sending) return;
    const nickname = $("chat-nickname").value.trim().replace(/\s+/g," ").slice(0,24);
    const body = $("chat-message").value.trim();
    if (!nickname || !body) return;
    if (body.length > 400) {
      feedback.textContent = "Pesan maksimal 400 karakter.";
      return;
    }
    if (/https?:\/\/|www\./i.test(body)) {
      feedback.textContent = "Untuk keamanan, chat global tidak menerima tautan.";
      return;
    }
    if (/(password|kata sandi|otp|kode verifikasi)\s*[:=]/i.test(body)) {
      feedback.textContent = "Jangan bagikan password, OTP, atau kode verifikasi.";
      return;
    }
    sending = true;
    send.disabled = true;
    const {data:userData} = await client.auth.getUser();
    const {error} = await client.from("global_chat_messages").insert({
      user_id:userData.user?.id,
      nickname,
      body
    });
    sending = false;
    send.disabled = false;
    if (error) {
      feedback.textContent = error.message.includes("rate") ? "Terlalu cepat mengirim pesan. Tunggu sebentar." : "Pesan tidak terkirim. Periksa koneksi atau coba lagi.";
      return;
    }
    $("chat-message").value = "";
    feedback.textContent = "Pesan dikirim.";
  });
  window.addEventListener("beforeunload", () => {
    if (client && channel) client.removeChannel(channel);
  });
  connect();
})();
