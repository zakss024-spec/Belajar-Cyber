(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const toast = $("#toast");
  let toastTimer;
  function notify(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }
  $("#year").textContent = new Date().getFullYear();

  // Apply the glitch treatment to selected display typography, not every paragraph.
  const glitchTargets = [".brand-word", "h1", ".section-heading h2", ".ctf-inner h2", ".console-label"];
  glitchTargets.forEach(selector => $(selector).forEach(element => {
    element.classList.add("glitch-text");
    element.setAttribute("data-glitch", element.textContent.trim().replace(/\\s+/g, " "));
    element.setAttribute("aria-label", element.textContent.trim().replace(/\\s+/g, " "));
  }));


  // Subtle Matrix rain. It is decorative and respects reduced-motion settings.
  const canvas = $("#matrix-rain");
  const ctx = canvas.getContext("2d");
  const chars = "01アイウエオカキクケコサシスセソタチツテト";
  let drops = [], fontSize = 13, columns = 0, rainFrame;
  function resizeRain() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(innerWidth * dpr);
    canvas.height = Math.floor(innerHeight * dpr);
    canvas.style.width = innerWidth + "px";
    canvas.style.height = innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    columns = Math.ceil(innerWidth / fontSize);
    drops = Array.from({length: columns}, () => Math.random() * -50);
  }
  function drawRain() {
    ctx.fillStyle = "rgba(5,9,6,0.08)";
    ctx.fillRect(0, 0, innerWidth, innerHeight);
    ctx.font = fontSize + "px monospace";
    for (let i = 0; i < drops.length; i++) {
      const char = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillStyle = Math.random() > .97 ? "#b9ffd0" : "#39ff78";
      ctx.fillText(char, i * fontSize, drops[i] * fontSize);
      if (drops[i] * fontSize > innerHeight && Math.random() > .978) drops[i] = 0;
      drops[i] += .45;
    }
    rainFrame = requestAnimationFrame(drawRain);
  }
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    resizeRain();
    drawRain();
    window.addEventListener("resize", resizeRain, {passive:true});
  } else {
    canvas.style.display = "none";
  }

  const menu = $("#menu-toggle"), nav = $(".top-nav");
  menu.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(open));
  });
  $$(".nav-link").forEach(link => link.addEventListener("click", () => nav.classList.remove("open")));

  const courses = {
    fundamentals: ["Cyber Fundamentals", "Mulai dari konsep CIA triad, aset, ancaman, risiko, dan keamanan digital."],
    networking: ["Linux & Networking", "Pelajari shell, file permission, IP, DNS, port, dan protokol jaringan."],
    websecurity: ["Web Application Security", "Kenali input validation, output encoding, session, dan access control."],
    defense: ["Cyber Defense", "Latihan hardening, log analysis, monitoring, dan incident response."],
    ctf: ["CTF & Digital Forensics", "Mulai dengan decoding, metadata, log, dan puzzle keamanan."]
  };
  $$("[data-course]").forEach(button => button.addEventListener("click", () => {
    const course = courses[button.dataset.course];
    notify(course[0] + " — " + course[1]);
  }));

  const labs = {
    login: {
      title:"LOGIN LAB / SIMULATED WEB", url:"lab.belajar-cyber.local/login", mission:"Identify the demo account.",
      description:"Periksa petunjuk lab dan gunakan akun latihan yang disediakan. Jangan gunakan kredensial pribadi.",
      hint:"Hint 1: akun demo adalah learner. Hint 2: kata sandi latihan adalah cyber-safe-01.",
      progress:"MISSION 01 / 03", type:"login"
    },
    shop: {
      title:"SHOP LAB / SIMULATED WEB", url:"lab.belajar-cyber.local/shop", mission:"Review the purchase logic.",
      description:"Dalam simulasi, cek apakah harga dan diskon ditentukan server atau hanya dari input pengguna.",
      hint:"Hint: nilai penting untuk transaksi harus dihitung dan divalidasi di server, bukan dipercaya dari browser.",
      progress:"MISSION 02 / 03", type:"shop"
    },
    logs: {
      title:"LOG DETECTIVE / TRAINING LOGS", url:"lab.belajar-cyber.local/logs", mission:"Spot the unusual event.",
      description:"Temukan pola login gagal yang tidak biasa dalam contoh log fiktif.",
      hint:"Hint: cari beberapa kegagalan login yang berulang dari sumber dan rentang waktu yang sama.",
      progress:"MISSION 03 / 03", type:"logs"
    },
    code: {
      title:"CODE REVIEW / TRAINING SOURCE", url:"lab.belajar-cyber.local/review", mission:"Choose the safer implementation.",
      description:"Bandingkan dua potongan kode latihan dan pilih yang melakukan validasi serta encoding dengan benar.",
      hint:"Hint: gunakan query parameterized dan lakukan output encoding sesuai konteks.",
      progress:"BONUS / CODE REVIEW", type:"code"
    }
  };
  let currentLab = "login";
  function renderLab(id) {
    currentLab = id;
    const lab = labs[id];
    $$(".lab-item").forEach(item => item.classList.toggle("active", item.dataset.lab === id));
    $("#lab-title").textContent = lab.title;
    $("#sim-url").textContent = lab.url;
    $("#mission-title").textContent = lab.mission;
    $("#mission-description").textContent = lab.description;
    $("#lab-progress").textContent = lab.progress;
    $("#mission-hint").textContent = "HINT / " + (id === "code" ? "REVIEW" : "01 / 02");
    $("#sim-feedback").className = "sim-feedback";
    $("#sim-feedback").textContent = "TRAINING MODE — " + (id === "login" ? "USE THE PROVIDED DEMO ACCOUNT" : "SIMULATION ONLY");
    const content = $("#sim-content");
    if (id === "login") {
      content.innerHTML = '<div class="sim-brand">NORTHSTAR<span> / TRAINING SITE</span></div><div class="sim-login"><div class="sim-title">Member access</div><p>Sign in to your training account.</p><label for="sim-user">USERNAME</label><input id="sim-user" autocomplete="off" placeholder="learner"><label for="sim-pass">PASSWORD</label><input id="sim-pass" type="password" placeholder="••••••••"><button id="sim-submit">SIGN IN <span>→</span></button><div id="sim-feedback" class="sim-feedback">TRAINING MODE — USE THE PROVIDED DEMO ACCOUNT</div></div><div class="sim-foot">DEMO APPLICATION · NO REAL ACCOUNTS</div>';
      $("#sim-submit").addEventListener("click", simulateLogin);
      $("#sim-pass").addEventListener("keydown", e => {if(e.key === "Enter") simulateLogin();});
    } else if (id === "shop") {
      content.innerHTML = '<div class="sim-brand">NORTHSTAR<span> / DEMO STORE</span></div><div class="sim-login"><div class="sim-title">Order review</div><p>Mock checkout — no payment or order is created.</p><label>ITEM</label><div class="sim-codebox">Training notebook · Rp 50.000</div><label>DISCOUNT CODE</label><input id="discount-code" placeholder="Try DEMO10"><button id="check-discount">CHECK RULE <span>→</span></button><div id="sim-feedback" class="sim-feedback">MISSION: VERIFY DISCOUNT RULES</div></div><div class="sim-foot">FAKE PRODUCTS · NO REAL TRANSACTIONS</div>';
      $("#check-discount").addEventListener("click", () => {
        const f = $("#sim-feedback");
        f.className = "sim-feedback success";
        f.textContent = "OBSERVATION: Server-side validation is required. This mock only demonstrates the rule.";
      });
    } else if (id === "logs") {
      content.innerHTML = '<div class="sim-brand">NORTHSTAR<span> / SAMPLE LOGS</span></div><div class="sim-login"><div class="sim-title">Authentication events</div><p>Fictional log data for analysis.</p><div class="sim-codebox">09:12:01 login ok user=maya<br>09:12:04 login fail user=admin<br>09:12:06 login fail user=admin<br>09:12:08 login fail user=admin<br>09:13:10 login ok user=maya</div><button id="check-logs">MARK SUSPICIOUS PATTERN <span>→</span></button><div id="sim-feedback" class="sim-feedback">MISSION: ANALYZE THE LOG</div></div><div class="sim-foot">SYNTHETIC DATA · TRAINING ONLY</div>';
      $("#check-logs").addEventListener("click", () => {
        const f = $("#sim-feedback");
        f.className = "sim-feedback success";
        f.textContent = "CORRECT: repeated admin failures may indicate an attempted account access.";
      });
    } else {
      content.innerHTML = '<div class="sim-brand">NORTHSTAR<span> / CODE REVIEW</span></div><div class="sim-login"><div class="sim-title">Which is safer?</div><p>Select the secure practice.</p><button id="unsafe-code">Build SQL by concatenating user input</button><button id="safe-code">Use parameterized query + validate input</button><div id="sim-feedback" class="sim-feedback">MISSION: SELECT THE SAFER DESIGN</div></div><div class="sim-foot">PSEUDOCODE · NO EXECUTION</div>';
      $("#unsafe-code").addEventListener("click", () => showReview(false));
      $("#safe-code").addEventListener("click", () => showReview(true));
    }
  }
  function simulateLogin() {
    const username = $("#sim-user").value.trim();
    const password = $("#sim-pass").value;
    const feedback = $("#sim-feedback");
    if (username === "learner" && password === "cyber-safe-01") {
      feedback.className = "sim-feedback success";
      feedback.textContent = "DEMO ACCESS GRANTED — NICE WORK. This is a local mock account.";
      notify("Mission complete: demo login berhasil.");
    } else {
      feedback.className = "sim-feedback error";
      feedback.textContent = "DEMO ACCESS DENIED — gunakan hint lab, bukan akun pribadi.";
    }
  }
  function showReview(correct) {
    const feedback = $("#sim-feedback");
    feedback.className = "sim-feedback " + (correct ? "success" : "error");
    feedback.textContent = correct ? "CORRECT: parameterized queries separate data from SQL instructions." : "TRY AGAIN: avoid mixing untrusted input into query strings.";
    if (correct) notify("Secure code review completed.");
  }
  $$(".lab-item").forEach(item => item.addEventListener("click", () => renderLab(item.dataset.lab)));
  $("#show-hint").addEventListener("click", () => notify(labs[currentLab].hint));
  $("#reset-lab").addEventListener("click", () => {renderLab(currentLab);notify("Lab simulasi direset.");});
  renderLab("login");

  $("#ctf-form").addEventListener("submit", event => {
    event.preventDefault();
    const answer = $("#ctf-answer").value.trim();
    const feedback = $("#ctf-feedback");
    if (answer === "BC{learn_cyber_safely}") {
      feedback.className = "ctf-feedback success";
      feedback.textContent = "FLAG ACCEPTED — Challenge complete.";
      notify("CTF challenge berhasil diselesaikan.");
    } else {
      feedback.className = "ctf-feedback error";
      feedback.textContent = "FLAG NOT MATCHED — coba decode string Base64 yang ditampilkan.";
    }
  });

  // Mark the visible navigation section as active.
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        $$(".nav-link").forEach(link => link.classList.toggle("active", link.getAttribute("href") === "#" + id));
      }
    });
  }, {rootMargin:"-35% 0px -55% 0px"});
  ["academy","labs","defense","ctf"].forEach(id => {const el = document.getElementById(id); if(el) sectionObserver.observe(el);});
})();