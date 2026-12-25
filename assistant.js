/* assistant.js — «مساعدك الذكي» لموقع طمأنينة
   ملف واحد: مدخل + شيت + ستايل. الاستخدام في index.html:
     <script src="assistant.js" defer></script>
   شكل المدخل بيتغير من TAM_AI_ENTRY: "fab" | "row" | "header" | "none".
   المفتاح عمرو ما بيبقى هنا — النداء بيروح لدالة على السيرفر. */

(function () {
  "use strict";

  // ====== الإعداد ======
  var PUBKEY = window.TAM_AI_PUBKEY || "sb_publishable_VMQYYnZ4n4OOUHvDSWA40g_NXHlhHCV";
  var ENDPOINT = window.TAM_AI_ENDPOINT || "https://uyynnamfpppxqyluenoa.supabase.co/functions/v1/site-assistant";
  var ENTRY = window.TAM_AI_ENTRY || "edge";
  var TITLE = "مساعدك الذكي";
  var SUB = "بيساعدك في المكتبة والتطبيق";
  var ROW_SUB = "اسأل عن قارئ أو سورة أو أي حاجة في الموقع";
  var MORE_SUB = "اسألني عن أي قارئ أو سورة أو ميزة في الموقع";
  var GREETING = "السلام عليكم ورحمة الله 🤍 أنا مساعدك الذكي — اسألني عن أي قارئ أو سورة أو أي حاجة في الموقع والتطبيق وأنا أدلك عليها.";
  var NOTE = "أنا هنا للبحث عن قارئ أو سورة، وشرح أي حاجة في الموقع. مش بفتي في الأحكام الشرعية.";
  var CHIPS = [
    ["عايز أسمع سورة الكهف بصوت ياسر الدوسري", "سورة الكهف للدوسري"],
    ["إزاي أحمل تلاوة على الموبايل؟", "تحميل تلاوة"],
    ["فين التفسير؟", "التفسير فين؟"],
    ["إيه الفرق بين الموقع والتطبيق؟", "الموقع والتطبيق"]
  ];

  var CSS = `
  .ai-entry-btn{width:auto;font-family:inherit;cursor:pointer;visibility:visible}

  /* المدخل: زرار صغير ملزوق في حرف الشاشة اليمين، نص الشاشة لفوق شوية */
  .ai-edge{position:fixed;right:10px;left:auto;top:40%;transform:translateY(-50%);z-index:2147483560;width:46px;height:54px;padding:0;border-radius:16px;border:1px solid rgba(234,179,8,.44);display:grid;place-items:center;background:linear-gradient(180deg,#13362a 0%,#0c2219 100%);color:#a9dcc6;box-shadow:0 6px 18px rgba(0,0,0,.40),0 0 0 1px rgba(234,179,8,.10),0 0 16px rgba(234,179,8,.12);transition:background .18s ease,color .18s ease,box-shadow .18s ease,border-color .18s ease}
  .ai-edge svg{width:25px;height:25px;opacity:.98}
  .ai-edge{display:none}
  body[data-pg="home"] .ai-edge{display:grid}
  .ai-edge.is-hidden{opacity:0;pointer-events:none}
  .ai-edge:active,.ai-edge.is-on{background:linear-gradient(180deg,#10b981 0%,#059669 100%);color:#04120d;border-color:rgba(253,224,71,.85);box-shadow:0 8px 22px rgba(16,185,129,.45),0 0 0 1px rgba(253,224,71,.35),0 0 22px rgba(234,179,8,.30)}
  html[data-theme="beige"] .ai-edge,html[data-theme="light"] .ai-edge{background:linear-gradient(180deg,#14352a 0%,#0e241c 100%);border-color:rgba(180,131,10,.45);color:#9ed3bb;box-shadow:0 6px 16px rgba(30,40,30,.18),0 0 14px rgba(180,131,10,.10)}

  /* أ: زرار دائري عايم فوق الشريط السفلي */
  .ai-fab{position:fixed;inset-inline-end:14px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:2147483560;width:50px;height:50px;padding:0;border-radius:50%;display:grid;place-items:center;background:linear-gradient(180deg,#0d221b 0%,#091612 100%);border:1.5px solid rgba(52,211,153,.55);color:#eab308;box-shadow:0 10px 26px rgba(0,0,0,.5),0 0 0 3px rgba(16,185,129,.10)}
  .ai-fab svg{width:22px;height:22px}
  body.pl-on .ai-fab{bottom:calc(160px + env(safe-area-inset-bottom))}

  /* ب: سطر داخل الرئيسية */
  .ai-row{display:flex;align-items:center;gap:14px;width:100%;padding:14px 16px;margin:0 0 14px;border-radius:18px;background:var(--bg-card);border:1px solid var(--border);text-align:start;color:var(--text-main)}
  .ai-row .ai-row-ic{width:38px;height:38px;flex:none;border-radius:12px;display:grid;place-items:center;background:rgba(234,179,8,.10);border:1px solid rgba(234,179,8,.30);color:#eab308}
  .ai-row .ai-row-ic svg{width:19px;height:19px}
  .ai-row .ai-row-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
  .ai-row .ai-row-tx b{font-size:13.5px;font-weight:800;line-height:1.4}
  .ai-row .ai-row-tx span{font-size:11.5px;color:var(--text-muted);font-weight:600;line-height:1.5}
  .ai-row .ai-row-go{width:18px;height:18px;flex:none;color:var(--text-muted)}

  /* ج: أيقونة في شبكة الهيدر */
  .ai-head-btn{width:36px;height:36px;min-width:36px;padding:0;border-radius:50%;display:grid;place-items:center;background:#10241d;border:1px solid #1e3e33;color:#eab308;flex:none}
  .ai-head-btn svg{width:17px;height:17px}

  .ai-opts{display:flex;flex-direction:column;gap:9px;margin:4px 0 6px;align-self:stretch;width:100%;max-width:100%}
  .ai-opt{width:100%;display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:14px;background:rgba(16,185,129,.09);border:1px solid rgba(52,211,153,.26);color:#c9e8dc;font:inherit;font-size:12px;font-weight:700;cursor:pointer;white-space:normal;text-align:start;box-shadow:none;justify-content:flex-start}
  .ai-opt:active{background:rgba(16,185,129,.2)}
  .ai-opt svg{width:15px;height:15px;flex:none;color:#eab308}
  .ai-opt span{flex:1;min-width:0}
  html[data-theme="beige"] .ai-opt,html[data-theme="light"] .ai-opt{background:#fff;border-color:#dfe4dd;color:#3c4f45}

  /* سطر داخل صفحة المزيد */
  .ai-more-tx{display:flex;flex-direction:column;gap:2px;min-width:0;text-align:start}
  .ai-more-tx b{font-size:12px;font-weight:800;color:var(--text-main,#e8f1ec)}
  .ai-more-tx small{font-size:10.5px;font-weight:600;color:var(--text-muted,#7c948b);line-height:1.5}

  /* الشيت */
  .ai-scrim{position:fixed;inset:0;z-index:2147483570;background:rgba(3,9,7,.62);opacity:0;pointer-events:none;transition:opacity .26s ease}
  .ai-scrim.on{opacity:1;pointer-events:auto}
  .ai-sheet{position:fixed;inset-inline:0;bottom:0;z-index:2147483580;margin:0 auto;max-width:480px;max-height:92vh;display:flex;flex-direction:column;background:linear-gradient(180deg,#0e241c 0%,#091612 100%);border:1px solid rgba(52,211,153,.26);border-bottom:0;border-radius:28px 28px 0 0;box-shadow:0 -22px 60px rgba(0,0,0,.62);transform:translateY(102%);transition:transform .3s cubic-bezier(.32,.72,0,1);visibility:hidden;font-family:inherit}
  .ai-sheet.on{transform:translateY(0);visibility:visible}
  .ai-grab{width:44px;height:5px;border-radius:999px;background:#24493b;margin:11px auto 4px;flex:none}
  .ai-head{display:flex;align-items:center;gap:13px;padding:6px 18px 18px;border-bottom:0;flex:none}
  .ai-emblem{width:42px;height:42px;border-radius:14px;display:grid;place-items:center;flex:none;background:rgba(234,179,8,.10);border:1px solid rgba(234,179,8,.34);color:#eab308}
  .ai-emblem svg{width:23px;height:23px}
  .ai-emblem svg .ai-sp,.ai-av svg .ai-sp,.ai-row-ic svg .ai-sp{stroke:#fde047}
  .ai-edge.is-on svg .ai-sp{stroke:#04120d}
  .ai-head h2{margin:0;font-size:15px;font-weight:800;line-height:1.35;color:#f3f7f5}
  .ai-head p{margin:1px 0 0;font-size:10.5px;color:#7c948b;font-weight:600}
  .ai-close{margin-inline-start:auto;width:32px;min-width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:#10241d;border:1px solid #1e3e33;color:#b7c9c2;cursor:pointer;padding:0;flex:none}
  .ai-close svg{width:14px;height:14px}
  .ai-chat{flex:1;overflow-y:auto;padding:4px 18px 10px;display:flex;flex-direction:column;gap:14px;min-height:240px}
  .ai-note{align-self:center;text-align:center;font-size:10.5px;line-height:1.75;color:#7f978e;background:rgba(16,185,129,.05);border:1px solid rgba(16,185,129,.12);border-radius:14px;padding:9px 14px;max-width:94%}
  .ai-msg{display:flex;gap:8px;max-width:88%;align-items:flex-end}
  .ai-msg .ai-av{width:28px;height:28px;border-radius:10px;display:grid;place-items:center;flex:none;background:rgba(234,179,8,.10);border:1px solid rgba(234,179,8,.3);color:#eab308;margin-bottom:2px}
  .ai-msg .ai-av svg{width:13px;height:13px}
  .ai-bubble{padding:12px 15px;border-radius:20px;font-size:13px;line-height:1.95;border:1px solid rgba(52,211,153,.15);background:#102019;box-shadow:0 2px 10px rgba(0,0,0,.22);color:#f3f7f5;white-space:pre-wrap;word-break:break-word}
  .ai-bubble b{color:#fde047;font-weight:700}
  .ai-msg.a{align-self:flex-start}
  .ai-msg.a .ai-bubble{border-start-start-radius:8px}
  .ai-msg.u{align-self:flex-end;flex-direction:row-reverse}
  .ai-msg.u .ai-bubble{background:rgba(16,185,129,.15);border-color:rgba(52,211,153,.32);border-start-end-radius:8px;box-shadow:0 2px 10px rgba(0,0,0,.18)}
  .ai-typing{display:inline-flex;gap:5px;align-items:center;padding:2px 0}
  .ai-typing i{width:6px;height:6px;border-radius:50%;background:#34d399;opacity:.45;animation:aiTp 1s infinite}
  .ai-typing i:nth-child(2){animation-delay:.15s}
  .ai-typing i:nth-child(3){animation-delay:.3s}
  @keyframes aiTp{0%,60%,100%{opacity:.35;transform:translateY(0)}30%{opacity:1;transform:translateY(-3px)}}
  .ai-chips{display:flex;flex-wrap:wrap;gap:8px;padding:2px 18px 12px;flex:none}
  .ai-chip{flex:0 0 auto;width:auto;padding:8px 14px;border-radius:999px;background:#0e1f19;border:1px solid rgba(52,211,153,.16);color:#b7c9c2;font-size:11.5px;font-weight:600;cursor:pointer;white-space:nowrap;font-family:inherit}
  .ai-inputrow{display:flex;align-items:center;gap:10px;padding:10px 16px calc(14px + env(safe-area-inset-bottom));border-top:0;flex:none;background:transparent}
  .ai-inputrow input{flex:1 1 auto;width:auto;min-width:0;background:#0e1f19;border:1px solid rgba(52,211,153,.18);border-radius:18px;padding:13px 16px;color:#f3f7f5;font-size:13px;outline:none;font-family:inherit}
  .ai-inputrow input::placeholder{color:#7c948b}
  .ai-inputrow input:focus{border-color:rgba(52,211,153,.5)}
  .ai-send{width:44px;min-width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(180deg,#10b981,#059669);border:0;color:#04120d;cursor:pointer;flex:none;padding:0;box-shadow:0 6px 16px rgba(16,185,129,.32)}
  .ai-send svg{width:17px;height:17px}
  .ai-send[disabled]{opacity:.55}
  html[data-theme="beige"] .ai-sheet,html[data-theme="light"] .ai-sheet{background:linear-gradient(180deg,#fdfcf7 0%,#f4f6f1 100%);border-color:#dfe1e6}
  html[data-theme="beige"] .ai-head h2,html[data-theme="light"] .ai-head h2{color:#1e2a22}
  html[data-theme="beige"] .ai-bubble,html[data-theme="light"] .ai-bubble{background:#fff;border-color:#e2e5df;color:#1e2a22}
  html[data-theme="beige"] .ai-msg.u .ai-bubble,html[data-theme="light"] .ai-msg.u .ai-bubble{background:rgba(16,185,129,.12);border-color:rgba(16,185,129,.28)}
  html[data-theme="beige"] .ai-chip,html[data-theme="light"] .ai-chip{background:#fff;border-color:#e2e5df;color:#41544a}
  html[data-theme="beige"] .ai-inputrow,html[data-theme="light"] .ai-inputrow{background:rgba(255,255,255,.7);border-top-color:rgba(0,0,0,.06)}
  html[data-theme="beige"] .ai-inputrow input,html[data-theme="light"] .ai-inputrow input{background:#fff;border-color:#e2e5df;color:#1e2a22}
  html[data-theme="beige"] .ai-row,html[data-theme="light"] .ai-row{background:#fff;border-color:#e2e5df}
  html[data-theme="beige"] .ai-head-btn,html[data-theme="light"] .ai-head-btn{background:#fff;border-color:#dfe1e6}
  `;

  // أيقونة المساعد: رأس روبوت بخط رفيع من خطوط الموقع + نقطة ذهبية على الأنتينا
  var ICON_ROBOT = '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 9.6a4.2 4.2 0 0 1 4.2-4.2h7.2a4.2 4.2 0 0 1 4.2 4.2v5.8a4.2 4.2 0 0 1-4.2 4.2H8.4a4.2 4.2 0 0 1-4.2-4.2z" stroke="currentColor" stroke-width="2.2"/><path d="M12 5.4V3.6" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="2.7" r="1.6" fill="#eab308" stroke="#eab308" stroke-width="1"/><circle cx="9.1" cy="12" r="1.55" fill="currentColor" stroke="none"/><circle cx="14.9" cy="12" r="1.55" fill="currentColor" stroke="none"/><path d="M9.8 16.2h4.4" stroke="currentColor" stroke-width="2"/></svg>';
  var SPARK = ICON_ROBOT;
  var CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6l-6 6 6 6"/></svg>';

  // الترحيب مرة واحدة في الجلسة، ومش بيتحسب على حد الرسايل ولا بيتسجل
  function greetingBubble() {
    var KEY = "tam_ai_greet_v1";
    try { if (sessionStorage.getItem(KEY) === "1") return ""; } catch (e) {}
    try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
    return '<div class="ai-msg a ai-greet"><div class="ai-av">' + SPARK + '</div><div class="ai-bubble">' + GREETING + "</div></div>";
  }

  var GO_LABEL = {
    "nav:reciters": "القراء والتلاوات", "nav:favs": "المفضلة", "nav:friends": "أصدقاء المنصة",
    "click:musOpen": "المصحف والتدبر", "home:#tmDay": "آية اليوم", "home:#tmKh": "الورد والختمة",
    "dh:d:#dhikr": "الأذكار اليومية", "dh:d:#adhkar": "الأدعية والأحاديث", "dh:t:#dkT": "التسابيح",
    "home:.top-listened-card": "الأكثر استماعًا", "home:#dailyPicks": "تلاوات مختارة",
    "home:#tmKahf": "سورة الكهف يوم الجمعة", "account": "الحساب والمزامنة", "spotlight": "رسالة اليوم"
  };
  var PLAY_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4.8a1 1 0 0 1 1.5-.87l9.2 6.2a1 1 0 0 1 0 1.74l-9.2 6.2A1 1 0 0 1 7 17.2z"/></svg>';
  var GO_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13"/><path d="M13 6.5 18.5 12 13 17.5"/></svg>';

  function makeSheet(open, close) {
    var scrim = document.createElement("div");
    scrim.className = "ai-scrim";

    var sheet = document.createElement("section");
    sheet.className = "ai-sheet";
    sheet.id = "aiSheet";
    sheet.setAttribute("aria-hidden", "true");
    sheet.setAttribute("aria-label", TITLE);
    sheet.innerHTML =
      '<div class="ai-grab"></div>' +
      '<header class="ai-head">' +
        '<div class="ai-emblem">' + SPARK + "</div>" +
        "<div><h2>" + TITLE + "</h2><p>" + SUB + "</p></div>" +
        '<button class="ai-close" type="button" aria-label="إغلاق"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      "</header>" +
      '<div class="ai-chat" id="aiChat">' + greetingBubble() + '<div class="ai-note">' + NOTE + "</div></div>" +
      '<form class="ai-inputrow" id="aiForm" autocomplete="off">' +
        '<input id="aiInput" type="text" placeholder="اكتب سؤالك…" aria-label="اكتب سؤالك" maxlength="500">' +
        '<button class="ai-send" id="aiSend" type="submit" aria-label="إرسال"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5 20 5l-4 15-4.5-5.5z"/><path d="M11.5 14.5 20 5"/></svg></button>' +
      "</form>";

    document.body.appendChild(scrim);
    document.body.appendChild(sheet);

    var chat = sheet.querySelector("#aiChat");
    var form = sheet.querySelector("#aiForm");
    var input = sheet.querySelector("#aiInput");
    var sendBtn = sheet.querySelector("#aiSend");
    var history = [];
    var busy = false;


    function openSheet() { if (window.tamaninaAssistant && window.tamaninaAssistant._edge) window.tamaninaAssistant._edge.classList.add("is-hidden"); sheet.classList.add("on"); scrim.classList.add("on"); sheet.setAttribute("aria-hidden", "false"); setTimeout(function () { try { input.focus(); } catch (e) {} }, 320); }
    function closeSheet() { sheet.classList.remove("on"); scrim.classList.remove("on"); sheet.setAttribute("aria-hidden", "true"); if (window.tamaninaAssistant && window.tamaninaAssistant._edge) { window.tamaninaAssistant._edge.classList.remove("is-on"); window.tamaninaAssistant._edge.classList.remove("is-hidden"); } }

    scrim.addEventListener("click", closeSheet);

    // سحب لتحت يقفل الشيت
    (function () {
      var startY = null, dy = 0, dragging = false;
      var handle = sheet.querySelector(".ai-grab");
      var head = sheet.querySelector(".ai-head");
      function down(ev) {
        var t = ev.touches ? ev.touches[0] : ev;
        startY = t.clientY; dy = 0; dragging = true;
        sheet.style.transition = "none";
      }
      function move(ev) {
        if (!dragging || startY === null) return;
        var t = ev.touches ? ev.touches[0] : ev;
        dy = Math.max(0, t.clientY - startY);
        if (dy > 0) { sheet.style.transform = "translateY(" + dy + "px)"; if (ev.cancelable) ev.preventDefault(); }
      }
      function up() {
        if (!dragging) return;
        dragging = false;
        sheet.style.transition = "";
        sheet.style.transform = "";
        if (dy > 70) closeSheet();
        startY = null; dy = 0;
      }
      [handle, head].forEach(function (elm) {
        if (!elm) return;
        elm.addEventListener("touchstart", down, { passive: true });
        elm.addEventListener("touchmove", move, { passive: false });
        elm.addEventListener("touchend", up);
        elm.addEventListener("touchcancel", up);
        elm.addEventListener("mousedown", down);
        document.addEventListener("mousemove", move);
        document.addEventListener("mouseup", up);
      });
    })();
    sheet.querySelector(".ai-close").addEventListener("click", closeSheet);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });

    function addUser(text) {
      var m = document.createElement("div");
      m.className = "ai-msg u";
      var b = document.createElement("div");
      b.className = "ai-bubble";
      b.textContent = text;
      m.appendChild(b);
      chat.appendChild(m);
      chat.scrollTop = chat.scrollHeight;
    }
    function addBot(text) {
      var m = document.createElement("div");
      m.className = "ai-msg a";
      m.innerHTML = '<div class="ai-av">' + SPARK + "</div>";
      var b = document.createElement("div");
      b.className = "ai-bubble";
      b.textContent = text;
      m.appendChild(b);
      chat.appendChild(m);
      chat.scrollTop = chat.scrollHeight;
    }
    function typing(on) {
      var t = document.getElementById("aiTyping");
      if (on && !t) {
        var m = document.createElement("div");
        m.className = "ai-msg a";
        m.id = "aiTyping";
        m.innerHTML = '<div class="ai-av">' + SPARK + '</div><div class="ai-bubble"><span class="ai-typing"><i></i><i></i><i></i></span></div>';
        chat.appendChild(m);
        chat.scrollTop = chat.scrollHeight;
      } else if (!on && t) { t.remove(); }
    }

    function addOptions(list) {
      if (!list || !list.length) return;
      var box = document.createElement("div");
      box.className = "ai-opts";
      list.forEach(function (o) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "ai-opt";
        if (o.t === "play") {
          b.innerHTML = PLAY_IC + "<span>تشغيل · " + o.r + "</span>";
          b.addEventListener("click", function () {
            var q = "?reciter=" + encodeURIComponent(o.r);
            if (o.w) q += "&riwaya=" + encodeURIComponent(o.w);
            if (o.s) q += "&surah=" + encodeURIComponent(o.s);
            location.href = location.pathname + q;
          });
        } else {
          var label = GO_LABEL[o.g] || "";
          if (!label) return;
          b.innerHTML = GO_IC + "<span>" + label + "</span>";
          b.addEventListener("click", function () {
            var el = document.querySelector('[data-go="' + o.g + '"]');
            closeSheet();
            if (el) setTimeout(function () { el.click(); }, 120);
          });
        }
        box.appendChild(b);
      });
      if (box.children.length) chat.appendChild(box);
      chat.scrollTop = chat.scrollHeight;
    }

    function ask(text) {
      var ctl = (window.AbortController) ? new AbortController() : null;
      var timer = ctl ? setTimeout(function () { try { ctl.abort(); } catch (e) {} }, 25000) : null;
      var opts = {
        method: "POST",
        headers: { "Content-Type": "application/json", "apikey": PUBKEY, "Authorization": "Bearer " + PUBKEY },
        body: JSON.stringify({ message: text, history: history.slice(-6) })
      };
      if (ctl) opts.signal = ctl.signal;
      return fetch(ENDPOINT, opts).then(function (r) {
        if (timer) clearTimeout(timer);
        return r.json().then(function (d) { return { ok: r.ok, status: r.status, data: d }; });
      }, function (e) {
        if (timer) clearTimeout(timer);
        e = e || {};
        if (e.name === "AbortError") return { ok: false, status: 0, data: { reply: "الرد اتأخر أوي. جرّب تسأل تاني." } };
        throw e;
      });
    }

    function send(text) {
      text = String(text || "").trim();
      if (!text || busy) return;
      busy = true;
      sendBtn.disabled = true;
      addUser(text);
      history.push({ role: "user", content: text });
      input.value = "";
      typing(true);
      var t0 = (window.performance && performance.now) ? performance.now() : Date.now();

      ask(text).then(function (res) {
        typing(false);
        var d = res.data || {};
        if (d.reply) { addBot(d.reply); history.push({ role: "assistant", content: d.reply }); if (d.options) addOptions(d.options); }
        else addBot("معلش، المساعد مش متاح دلوقتي. جرّب تاني بعد شوية.");
      }).catch(function () {
        typing(false);
        addBot("معلش، النت قطع عندي. جرّب تاني.");
      }).then(function () {
        var ms = Math.round(((window.performance && performance.now) ? performance.now() : Date.now()) - t0);
        document.documentElement.setAttribute("data-ai-ms", String(ms));
        busy = false;
        sendBtn.disabled = false;
        try { input.focus(); } catch (e) {}
      });
    }

    form.addEventListener("submit", function (e) { e.preventDefault(); send(input.value); });

    return { open: openSheet, close: closeSheet, send: send };
  }

  function buildEntry(api) {
    if (ENTRY === "none") return;

    if (ENTRY === "edge") {
      var e = document.createElement("button");
      e.type = "button";
      e.className = "ai-edge ai-entry-btn";
      e.setAttribute("aria-label", TITLE);
      e.innerHTML = SPARK;
      e.addEventListener("click", function () { api.open(); e.classList.add("is-on"); });
      document.body.appendChild(e);
      api._edge = e;
      return;
    }

    if (ENTRY === "fab") {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "ai-fab ai-entry-btn";
      b.setAttribute("aria-label", TITLE);
      b.innerHTML = SPARK;
      b.addEventListener("click", api.open);
      document.body.appendChild(b);
      return;
    }

    if (ENTRY === "header") {
      var put = function () {
        var tools = document.querySelector(".tam-hero-tools") || document.querySelector(".header-tools");
        if (!tools) return false;
        if (tools.querySelector(".ai-head-btn")) return true;
        var h = document.createElement("button");
        h.type = "button";
        h.className = "hero-btn ai-head-btn ai-entry-btn";
        h.setAttribute("aria-label", TITLE);
        h.innerHTML = SPARK;
        h.addEventListener("click", api.open);
        tools.insertBefore(h, tools.firstChild);
        return true;
      };
      if (!put()) {
        var tries = 0;
        var iv = setInterval(function () { if (put() || ++tries > 20) clearInterval(iv); }, 400);
      }
      return;
    }

    if (ENTRY === "row") {
      var putRow = function () {
        if (document.querySelector(".ai-row")) return true;
        var anchor = document.getElementById("tmKh") || document.querySelector(".top-listened-card") || document.querySelector(".player-box");
        if (!anchor || !anchor.parentNode) return false;
        var r = document.createElement("button");
        r.type = "button";
        r.className = "ai-row ai-entry-btn";
        r.innerHTML =
          '<span class="ai-row-ic">' + SPARK + "</span>" +
          '<span class="ai-row-tx"><b>' + TITLE + "</b><span>" + ROW_SUB + "</span></span>" +
          '<span class="ai-row-go">' + CHEV + "</span>";
        r.addEventListener("click", api.open);
        anchor.parentNode.insertBefore(r, anchor.nextSibling);
        return true;
      };
      if (!putRow()) {
        var n = 0;
        var iv2 = setInterval(function () { if (putRow() || ++n > 25) clearInterval(iv2); }, 400);
      }
    }
  }

  function injectMoreRow(api) {
    var body = document.querySelector("#morePage .more-group .more-body");
    if (!body || body.querySelector('[data-ai="open"]')) return;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "more-link ai-more";
    b.setAttribute("data-ai", "open");
    b.innerHTML =
      '<span class="ml-grp"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g transform="translate(12 12) scale(1.0924) translate(-11.99 -12.5)" stroke-width="1.465"><path d="M4 7.4A2.4 2.4 0 0 1 6.4 5h11.2A2.4 2.4 0 0 1 20 7.4v7A2.4 2.4 0 0 1 17.6 16.8H9.4L5.2 20v-3.2A2.4 2.4 0 0 1 4 14.4z"/></g></svg><span class="ai-more-tx"><b>' + TITLE + '</b><small>' + MORE_SUB + '</small></span></span>' +
      '<span aria-hidden="true">\u2039</span>';
    b.addEventListener("click", function () { api.open(); });
    body.insertBefore(b, body.firstChild);
  }

  function boot() {
    if (document.getElementById("aiSheet")) return;
    var style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    var api = makeSheet();
    buildEntry(api);
    injectMoreRow(api);
    window.tamaninaAssistant = api;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
