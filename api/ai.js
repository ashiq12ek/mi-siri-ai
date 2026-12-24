<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Mi-Siri AI</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    body { background-color: #0b0d17; color: #f1f5f9; height: 100dvh; display: flex; flex-direction: column; overflow: hidden; }
    
    /* Header */
    header { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; background: #131626; border-bottom: 1px solid #242942; }
    .brand { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 1.1rem; color: #fff; }
    .badge { font-size: 0.7rem; background: #4f46e5; padding: 2px 8px; border-radius: 12px; font-weight: 600; }
    .header-actions { display: flex; gap: 8px; }
    .btn-small { background: #1e233b; border: 1px solid #333b5c; color: #cbd5e1; padding: 6px 10px; border-radius: 8px; font-size: 0.8rem; cursor: pointer; }

    /* Chat Area */
    #chat-container { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 14px; }
    
    /* Welcome & Presets */
    #welcome { margin: auto 0; text-align: center; padding: 10px; }
    #welcome h1 { font-size: 1.6rem; margin-bottom: 6px; background: linear-gradient(90deg, #818cf8, #c084fc); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    #welcome p { color: #94a3b8; font-size: 0.9rem; margin-bottom: 20px; }
    .presets { display: grid; grid-template-columns: 1fr; gap: 10px; max-width: 500px; margin: 0 auto; }
    @media (min-width: 600px) { .presets { grid-template-columns: 1fr 1fr; } }
    .preset-card { background: #161a2d; border: 1px solid #272e4f; padding: 12px 14px; border-radius: 12px; text-align: left; color: #e2e8f0; font-size: 0.85rem; cursor: pointer; transition: 0.2s; }
    .preset-card:hover { background: #1f2540; border-color: #6366f1; }

    /* Messages */
    .msg { max-width: 85%; padding: 12px 14px; border-radius: 14px; line-height: 1.5; font-size: 0.95rem; word-wrap: break-word; }
    .msg.user { align-self: flex-end; background: #4f46e5; color: #fff; border-bottom-right-radius: 4px; }
    .msg.ai { align-self: flex-start; background: #161a2d; border: 1px solid #272e4f; color: #e2e8f0; border-bottom-left-radius: 4px; }
    .msg.ai img { max-width: 100%; border-radius: 10px; margin-top: 8px; display: block; border: 1px solid #333b5c; }
    .msg.ai pre { background: #0b0d17; padding: 10px; border-radius: 8px; overflow-x: auto; margin-top: 8px; font-size: 0.85rem; }

    /* Bottom Mode Tabs & Input */
    .bottom-bar { background: #131626; border-top: 1px solid #242942; padding: 10px 12px; }
    .tabs { display: flex; gap: 8px; margin-bottom: 10px; overflow-x: auto; }
    .tab { padding: 5px 14px; border-radius: 20px; font-size: 0.8rem; background: #1e233b; color: #94a3b8; border: 1px solid transparent; cursor: pointer; white-space: nowrap; }
    .tab.active { background: #4f46e5; color: #fff; }
    .input-row { display: flex; gap: 8px; align-items: center; }
    #user-input { flex: 1; background: #0b0d17; border: 1px solid #2e3658; color: #fff; padding: 12px 14px; border-radius: 12px; font-size: 0.95rem; outline: none; }
    #user-input:focus { border-color: #6366f1; }
    #send-btn { background: #4f46e5; border: none; color: #fff; padding: 12px 18px; border-radius: 12px; font-weight: 600; cursor: pointer; }
    #send-btn:disabled { opacity: 0.5; }
    .footer-note { text-align: center; font-size: 0.7rem; color: #64748b; margin-top: 6px; }

    /* Language Modal */
    #lang-modal { position: fixed; inset: 0; background: rgba(0,0,0,0.75); display: none; justify-content: center; align-items: center; z-index: 100; padding: 16px; }
    .modal-box { background: #161a2d; border: 1px solid #333b5c; border-radius: 16px; padding: 20px; width: 100%; max-width: 360px; }
    .modal-box h2 { font-size: 1.2rem; margin-bottom: 6px; }
    .modal-box p { font-size: 0.85rem; color: #94a3b8; margin-bottom: 16px; }
    label { display: block; font-size: 0.8rem; color: #cbd5e1; margin-bottom: 6px; }
    select { width: 100%; padding: 10px; border-radius: 10px; background: #0b0d17; border: 1px solid #333b5c; color: #fff; margin-bottom: 14px; font-size: 0.9rem; }
    .modal-btn { width: 100%; padding: 11px; background: #4f46e5; border: none; border-radius: 10px; color: #fff; font-weight: 600; cursor: pointer; font-size: 0.95rem; }
  </style>
</head>
<body>

  <header>
    <div class="brand">Mi-Siri AI <span class="badge">Pro</span></div>
    <div class="header-actions">
      <button class="btn-small" id="lang-btn">🌐 Language</button>
    </div>
  </header>

  <div id="chat-container">
    <div id="welcome">
      <h1>Welcome to Mi-Siri AI</h1>
      <p>Your intelligent international assistant. How can I help you today?</p>
      <div class="presets">
        <div class="preset-card" onclick="usePreset('Create a 7-day productivity plan to master a new skill in 2 hours a day', 'chat')">
          📅 <b>Productivity Plan</b><br>Master a new skill in 7 days (2 hrs/day)
        </div>
        <div class="preset-card" onclick="usePreset('Write a clean, responsive HTML/CSS code for a modern landing page', 'chat')">
          💻 <b>Web Development</b><br>Clean HTML/CSS code for a modern landing page
        </div>
        <div class="preset-card" onclick="usePreset('Draft a polite, professional email requesting a project deadline extension', 'chat')">
          ✉️ <b>Professional Email</b><br>Request a project deadline extension politely
        </div>
        <div class="preset-card" onclick="usePreset('futuristic modern city at sunset, cinematic 3D', 'image')">
          🎨 <b>Image Generation</b><br>Cinematic 3D image of a futuristic city at sunset
        </div>
      </div>
    </div>
  </div>

  <div class="bottom-bar">
    <div class="tabs">
      <div class="tab active" onclick="setMode('chat', this)">Chat</div>
      <div class="tab" onclick="setMode('image', this)">Image</div>
    </div>
    <div class="input-row">
      <input type="text" id="user-input" placeholder="Message Mi-Siri AI..." autocomplete="off" />
      <button id="send-btn" onclick="sendMessage()">Send</button>
    </div>
    <div class="footer-note">Powered by AS Studio</div>
  </div>

  <!-- Language & Slang Popup -->
  <div id="lang-modal">
    <div class="modal-box">
      <h2>Choose Language & Style</h2>
      <p>Standard English is default. Select your preferred slang for Malayalam or Hindi.</p>
      
      <label for="lang-select">Language</label>
      <select id="lang-select" onchange="updateSlangOptions()">
        <option value="English">English (Default)</option>
        <option value="Malayalam">Malayalam</option>
        <option value="Hindi">Hindi</option>
      </select>

      <label for="slang-select">Slang / Style</label>
      <select id="slang-select"></select>

      <button class="modal-btn" onclick="saveLanguagePrefs()">Save & Start</button>
    </div>
  </div>

  <script>
    let currentMode = "chat";
    let chatHistory = [];
    let selectedLang = localStorage.getItem("misiri_lang") || "English";
    let selectedSlang = localStorage.getItem("misiri_slang") || "Standard";

    const slangMap = {
      English: [
        { val: "Standard", label: "Standard International English" },
        { val: "GenZ", label: "Gen-Z / Casual English" },
        { val: "Indian", label: "Indian English" }
      ],
      Malayalam: [
        { val: "Standard", label: "Standard Malayalam" },
        { val: "Malabar", label: "Malabar / Kozhikode Slang" },
        { val: "Kottayam", label: "Kottayam / Central Slang" },
        { val: "Trivandrum", label: "Trivandrum Slang" }
      ],
      Hindi: [
        { val: "Standard", label: "Standard Hindi" },
        { val: "Mumbaiya", label: "Mumbaiya / Tapori Slang" },
        { val: "Delhi", label: "Delhi / Desi Slang" }
      ]
    };

    const langModal = document.getElementById("lang-modal");
    const langSelect = document.getElementById("lang-select");
    const slangSelect = document.getElementById("slang-select");
    const langBtn = document.getElementById("lang-btn");

    function updateSlangOptions() {
      const lang = langSelect.value;
      slangSelect.innerHTML = "";
      slangMap[lang].forEach(opt => {
        const el = document.createElement("option");
        el.value = opt.val;
        el.textContent = opt.label;
        slangSelect.appendChild(el);
      });
    }

    function updateLangButton() {
      langBtn.textContent = `🌐 ${selectedLang} (${selectedSlang})`;
    }

    function saveLanguagePrefs() {
      selectedLang = langSelect.value;
      selectedSlang = slangSelect.value;
      localStorage.setItem("misiri_lang", selectedLang);
      localStorage.setItem("misiri_slang", selectedSlang);
      updateLangButton();
      langModal.style.display = "none";
    }

    langBtn.onclick = () => {
      langSelect.value = selectedLang;
      updateSlangOptions();
      slangSelect.value = selectedSlang;
      langModal.style.display = "flex";
    };

    // Show popup on first visit
    if (!localStorage.getItem("misiri_lang")) {
      langSelect.value = "English";
      updateSlangOptions();
      langModal.style.display = "flex";
    }
    updateLangButton();

    function setMode(mode, el) {
      currentMode = mode;
      document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
      el.classList.add("active");
      document.getElementById("user-input").placeholder =
        mode === "image" ? "Describe the image you want to create..." : "Message Mi-Siri AI...";
    }

    function usePreset(text, mode) {
      const tabs = document.querySelectorAll(".tab");
      setMode(mode, mode === "image" ? tabs[1] : tabs[0]);
      document.getElementById("user-input").value = text;
      sendMessage();
    }

    function formatText(text) {
      // Escape basic HTML except line breaks
      let safe = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      // Convert Markdown Images ![alt](url) to <img>
      safe = safe.replace(/!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/g, '<img src="$2" alt="$1" loading="lazy" />');
      // Convert Bold **text**
      safe = safe.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
      // Convert Code blocks ```...```
      safe = safe.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
      // New lines
      safe = safe.replace(/\n/g, "<br>");
      return safe;
    }

    function addMessage(text, sender) {
      const welcome = document.getElementById("welcome");
      if (welcome) welcome.style.display = "none";

      const container = document.getElementById("chat-container");
      const div = document.createElement("div");
      div.className = `msg ${sender}`;
      if (sender === "ai") {
        div.innerHTML = formatText(text);
      } else {
        div.textContent = text;
      }
      container.appendChild(div);
      container.scrollTop = container.scrollHeight;
      return div;
    }

    document.getElementById("user-input").addEventListener("keydown", e => {
      if (e.key === "Enter") sendMessage();
    });

    async function sendMessage() {
      const input = document.getElementById("user-input");
      const sendBtn = document.getElementById("send-btn");
      const text = input.value.trim();
      if (!text) return;

      input.value = "";
      addMessage(text, "user");
      const loadingDiv = addMessage(currentMode === "image" ? "Generating image..." : "Thinking...", "ai");
      sendBtn.disabled = true;

      chatHistory.push({ role: "user", parts: [{ text }] });

      try {
        const response = await fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: currentMode,
            prompt: text,
            language: selectedLang,
            slang: selectedSlang,
            payload: { contents: chatHistory }
          })
        });

        const data = await response.json();
        const reply =
          data?.candidates?.[0]?.content?.parts?.[0]?.text ||
          data?.error?.message ||
          data?.error ||
          "Sorry, I couldn't generate a response.";

        loadingDiv.innerHTML = formatText(reply);
        if (currentMode === "chat") {
          chatHistory.push({ role: "model", parts: [{ text: reply }] });
        }
      } catch (err) {
        loadingDiv.textContent = "Error: " + err.message;
      } finally {
        sendBtn.disabled = false;
      }
    }
  </script>
</body>
</html>
