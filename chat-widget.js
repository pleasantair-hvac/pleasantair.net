(function(){
  if(window.__PA_SHABBOS) return;
  var API = "https://pleasantair-chat.sites.tab.bot";
  var sidKey = "pa_chat_sid_v1";
  var sid = "";
  try { sid = localStorage.getItem(sidKey) || ""; } catch(e){}
  if(!sid){
    sid = "w_" + Math.random().toString(36).slice(2,10) + Date.now().toString(36).slice(-4);
    try { localStorage.setItem(sidKey, sid); } catch(e){}
  }

  var css = document.createElement("style");
  css.textContent = [
    ".pa-chat-fab{position:fixed;right:18px;bottom:20px;z-index:45;display:inline-flex;align-items:center;gap:10px;background:#0a2540;color:#fff;border:2px solid #FF4136;border-radius:999px;padding:12px 18px;font:700 15px/1.2 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;cursor:pointer;box-shadow:0 10px 26px rgba(10,37,64,.35)}",
    ".pa-chat-fab:hover{background:#0d3155}",
    ".pa-chat-dot{width:10px;height:10px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 3px rgba(34,197,94,.25)}",
    "@media(max-width:760px){.pa-chat-fab{bottom:80px;right:12px;padding:10px 14px;font-size:14px}}",
    ".pa-chat-panel{position:fixed;right:18px;bottom:84px;z-index:50;width:min(380px,calc(100vw - 24px));max-height:min(560px,calc(100dvh - 110px));background:#fff;border:1px solid #d9e3ea;border-radius:16px;box-shadow:0 18px 46px rgba(10,37,64,.28);display:none;flex-direction:column;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}",
    ".pa-chat-panel.open{display:flex}",
    "@media(max-width:760px){.pa-chat-panel{right:10px;left:10px;width:auto;bottom:80px;max-height:calc(100dvh - 100px)}}",
    ".pa-chat-hdr{background:linear-gradient(135deg,#0a2540,#0052b4);color:#fff;padding:14px 16px;display:flex;align-items:center;justify-content:space-between;gap:10px;border-bottom:3px solid #FF4136}",
    ".pa-chat-hdr strong{display:block;font-size:15px}",
    ".pa-chat-hdr small{display:block;font-size:12px;color:#cfe3f5}",
    ".pa-chat-close{background:rgba(255,255,255,.16);color:#fff;border:0;border-radius:999px;width:30px;height:30px;font-size:18px;cursor:pointer;line-height:1}",
    ".pa-chat-body{flex:1;overflow-y:auto;padding:14px;background:#f5f8fb;display:flex;flex-direction:column;gap:10px;min-height:210px}",
    ".pa-msg{max-width:86%;padding:10px 13px;border-radius:14px;font-size:14.5px;line-height:1.45;white-space:pre-wrap;word-break:break-word}",
    ".pa-msg.agent{align-self:flex-start;background:#fff;color:#16202a;border:1px solid #dce6ee;border-bottom-left-radius:4px}",
    ".pa-msg.visitor{align-self:flex-end;background:#0064d2;color:#fff;border-bottom-right-radius:4px}",
    ".pa-chips{display:flex;flex-wrap:wrap;gap:6px;padding:8px 12px;background:#fff;border-top:1px solid #e6eef4}",
    ".pa-chip{background:#eef5fc;color:#0a2540;border:1px solid #c9ddf1;border-radius:999px;padding:6px 11px;font-size:12.5px;font-weight:600;cursor:pointer}",
    ".pa-lead-row{display:flex;gap:6px;padding:8px 12px 0;background:#fff;border-top:1px solid #e6eef4}",
    ".pa-lead-row input{flex:1;min-width:0;padding:7px 9px;border:1px solid #cddae4;border-radius:8px;font-size:13px}",
    ".pa-chat-form{display:flex;gap:8px;padding:10px 12px;background:#fff}",
    ".pa-chat-form input{flex:1;min-width:0;padding:10px 12px;border:1px solid #c5d4e0;border-radius:10px;font-size:14.5px}",
    ".pa-chat-form button{background:#FF4136;color:#fff;border:0;border-radius:10px;padding:0 15px;font-weight:700;font-size:14px;cursor:pointer}",
    ".pa-typing{font-size:12.5px;color:#5a6773;padding:0 4px;display:none}",
    ".pa-typing.show{display:block}"
  ].join("");
  document.head.appendChild(css);

  var fab = document.createElement("button");
  fab.type = "button";
  fab.className = "pa-chat-fab";
  fab.setAttribute("aria-label","Ask Pleasant Air live assistant");
  fab.innerHTML = '<span class="pa-chat-dot"></span><span>Ask Pleasant Air</span>';

  var panel = document.createElement("section");
  panel.className = "pa-chat-panel";
  panel.setAttribute("aria-label","Pleasant Air live assistant");
  panel.innerHTML =
    '<div class="pa-chat-hdr"><div><strong>Pleasant Air Live Assistant</strong><small>Boilers &middot; Tankless &middot; O&amp;R Rebates</small></div><button type="button" class="pa-chat-close" aria-label="Close chat">&times;</button></div>' +
    '<div class="pa-chat-body" id="pa-chat-body"></div>' +
    '<div class="pa-chips" id="pa-chips">' +
      '<button type="button" class="pa-chip" data-q="How does the O&amp;R rebate program work?">O&amp;R rebates?</button>' +
      '<button type="button" class="pa-chip" data-q="Do I qualify for a heat pump rebate?">Do I qualify?</button>' +
      '<button type="button" class="pa-chip" data-q="Can I get a quote or service call?">Quote / Service</button>' +
    '</div>' +
    '<div class="pa-lead-row">' +
      '<input type="text" id="pa-name" placeholder="Name (optional)" autocomplete="name">' +
      '<input type="tel" id="pa-phone" placeholder="Phone for callback" autocomplete="tel">' +
    '</div>' +
    '<form class="pa-chat-form" id="pa-chat-form">' +
      '<input type="text" id="pa-input" placeholder="Ask a question..." required>' +
      '<button type="submit">Send</button>' +
    '</form>';

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  var bodyEl = document.getElementById("pa-chat-body");
  var formEl = document.getElementById("pa-chat-form");
  var inputEl = document.getElementById("pa-input");
  var nameEl = document.getElementById("pa-name");
  var phoneEl = document.getElementById("pa-phone");
  var pollTimer = null;

  var WELCOME = "Hi! Ask me anything about O&R Clean Heat rebates, boilers, tankless water heaters, or scheduling service — or drop your name & phone number for Yidel!";

  function render(msgs, pending){
    var list = [{ sender:"agent", text:WELCOME }].concat(msgs || []);
    bodyEl.innerHTML = "";
    list.forEach(function(m){
      var d = document.createElement("div");
      d.className = "pa-msg " + (m.sender === "visitor" ? "visitor" : "agent");
      d.textContent = m.text;
      bodyEl.appendChild(d);
    });
    if(pending){
      var t = document.createElement("div");
      t.className = "pa-typing show";
      t.textContent = "Pleasant Air assistant is typing...";
      bodyEl.appendChild(t);
    }
    bodyEl.scrollTop = bodyEl.scrollHeight;
  }
  render([], false);

  async function poll(){
    try {
      var r = await fetch(API + "/api/poll?sid=" + encodeURIComponent(sid));
      if(!r.ok) return;
      var d = await r.json();
      render(d.messages || [], Boolean(d.pending));
      if(!d.pending && pollTimer){ clearInterval(pollTimer); pollTimer = null; }
    } catch(e){}
  }

  async function ask(q){
    var txt = String(q || "").trim();
    if(!txt) return;
    inputEl.value = "";
    render([{ sender:"visitor", text:txt }], true);
    try {
      var r = await fetch(API + "/api/ask", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ sid:sid, name:nameEl.value.trim(), phone:phoneEl.value.trim(), text:txt })
      });
      var d = await r.json();
      if(d && d.messages) render(d.messages, true);
      if(!pollTimer) pollTimer = setInterval(poll, 1300);
    } catch(e){
      render([{ sender:"visitor", text:txt }, { sender:"agent", text:"Please call or text us directly at (845) 243-0409 — happy to help!" }], false);
    }
  }

  fab.addEventListener("click", function(){
    panel.classList.toggle("open");
    if(panel.classList.contains("open")){ poll(); inputEl.focus(); }
  });
  panel.querySelector(".pa-chat-close").addEventListener("click", function(){ panel.classList.remove("open"); });
  document.getElementById("pa-chips").addEventListener("click", function(ev){
    var b = ev.target.closest(".pa-chip");
    if(b) ask(b.getAttribute("data-q"));
  });
  formEl.addEventListener("submit", function(ev){
    ev.preventDefault();
    ask(inputEl.value);
  });
})();
