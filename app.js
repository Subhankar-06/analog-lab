// app.js - Main Application Bootstrap and Controller
(function() {
  let activeModuleId = null;

  const App = {
    init: function() {
      this.setupTheme();
      this.setupRouting();
      this.setupTabs();
      this.setupDashboardCards();
      this.setupAIChatbot();
      
      // Initial route handle
      this.handleRoute();
      
      this.showNotification("Virtual Lab Engine Initialized Successfully!", "success");
    },

    // Theme Switcher & Visual Colors
    setupTheme: function() {
      const themeBtn = document.getElementById('theme-toggle-btn');
      const themeLabel = document.querySelector('.theme-label');
      
      // Load saved preference
      const savedTheme = localStorage.getItem('analog_lab_theme') || 'dark';
      if (savedTheme === 'light') {
        document.body.classList.remove('dark-theme');
        if (themeLabel) themeLabel.innerHTML = `<i class="fa-solid fa-sun"></i> Light Mode`;
      } else {
        document.body.classList.add('dark-theme');
        if (themeLabel) themeLabel.innerHTML = `<i class="fa-solid fa-moon"></i> Dark Mode`;
      }

      if (themeBtn) {
        themeBtn.addEventListener('click', () => {
          document.body.classList.toggle('dark-theme');
          const isDark = document.body.classList.contains('dark-theme');
          
          if (isDark) {
            localStorage.setItem('analog_lab_theme', 'dark');
            if (themeLabel) themeLabel.innerHTML = `<i class="fa-solid fa-moon"></i> Dark Mode`;
            this.showNotification("Switched to High-Contrast Dark Mode", "success");
          } else {
            localStorage.setItem('analog_lab_theme', 'light');
            if (themeLabel) themeLabel.innerHTML = `<i class="fa-solid fa-sun"></i> Light Mode`;
            this.showNotification("Switched to Clean Light Mode", "success");
          }

          // Force update of the active simulator charts to adjust gridline colors
          if (activeModuleId && window.Simulators[activeModuleId]) {
            const container = document.getElementById('simulator-container');
            if (container) {
              window.Simulators[activeModuleId].init(container);
            }
          }
        });
      }
    },

    getThemeColors: function() {
      const isDark = document.body.classList.contains('dark-theme');
      return {
        grid: isDark ? 'rgba(255, 255, 255, 0.07)' : 'rgba(15, 23, 42, 0.08)',
        text: isDark ? '#94A3B8' : '#475569',
        message: '#3B82F6',   // Blue
        carrier: '#F59E0B',   // Yellow/Orange
        modulated: '#10B981', // Emerald
      };
    },

    // Routing System (SPA Hash Router)
    setupRouting: function() {
      window.addEventListener('hashchange', () => this.handleRoute());

      // Bind nav links clicks
      const navItems = document.querySelectorAll('.nav-item');
      navItems.forEach(item => {
        item.addEventListener('click', (e) => {
          const target = item.getAttribute('href');
          window.location.hash = target;
        });
      });
    },

    handleRoute: function() {
      const hash = window.location.hash || '#dashboard';
      const moduleId = hash.substring(1);

      // Deselect old nav items and select current
      document.querySelectorAll('.nav-item').forEach(el => {
        el.classList.remove('active');
        if (el.getAttribute('href') === hash) {
          el.classList.add('active');
        }
      });

      // Hide all viewports
      document.querySelectorAll('.viewport').forEach(v => {
        v.classList.remove('active');
      });

      // Cleanup current running simulator if switching
      if (activeModuleId && window.Simulators[activeModuleId]) {
        window.Simulators[activeModuleId].destroy();
      }

      if (moduleId === 'dashboard') {
        // Show dashboard viewport
        document.getElementById('view-dashboard').classList.add('active');
        document.getElementById('current-title').innerText = "Dashboard Home";
        activeModuleId = null;
      } 
      else if (moduleId === 'workbook') {
        // Show workbook viewport
        document.getElementById('view-workbook').classList.add('active');
        document.getElementById('current-title').innerText = "Virtual Experiment Workbook";
        activeModuleId = null;
        
        // Initialize Workbook view
        if (window.ExperimentMode) {
          const container = document.getElementById('workbook-container');
          window.ExperimentMode.init(container);
        }
      } 
      else {
        // Must be a simulator module
        const simulatorView = document.getElementById('view-simulator');
        if (!simulatorView) return;
        
        simulatorView.classList.add('active');
        activeModuleId = moduleId;

        // Reset to Simulator Workspace tab
        this.switchTab('simulation');

        // Retrieve theory details
        const details = window.TheoryData ? window.TheoryData[moduleId] : null;
        if (details) {
          document.getElementById('current-title').innerText = details.title;
          
          // Populate Theory Tab
          document.getElementById('theory-title').innerText = details.title + " Theory";
          
          const objPane = document.getElementById('theory-objective-content');
          objPane.innerHTML = details.objective;
          this.renderMath(objPane);
          
          const expPane = document.getElementById('theory-explanation-content');
          expPane.innerHTML = details.theory;
          this.renderMath(expPane);
          
          const mathPane = document.getElementById('theory-formula-content');
          mathPane.innerHTML = details.formula;
          this.renderMath(mathPane);

          // Populate Procedure Tab
          const procPane = document.getElementById('procedure-content');
          procPane.innerHTML = details.procedure;
          this.renderMath(procPane);
          
          const obsPane = document.getElementById('observation-instruction-content');
          obsPane.innerHTML = `<strong>Verification Note:</strong> ${details.observation}`;
          this.renderMath(obsPane);

          // Populate Viva Tab
          this.buildVivaSection(details.viva);
          const vivaContainer = document.getElementById('viva-container');
          this.renderMath(vivaContainer);
        }

        // Initialize specific simulator script
        const container = document.getElementById('simulator-container');
        if (window.Simulators && window.Simulators[moduleId]) {
          window.Simulators[moduleId].init(container);
        } else {
          container.innerHTML = `
            <div class="glass-panel text-center py-5">
              <i class="fas fa-exclamation-triangle text-amber-500 text-3xl mb-2"></i>
              <p class="font-bold">Simulator module [${moduleId}] is under development or failed to load.</p>
            </div>
          `;
        }
      }
    },

    // Tab switcher inside simulators
    setupTabs: function() {
      const tabItems = document.querySelectorAll('.tab-item');
      tabItems.forEach(item => {
        item.addEventListener('click', () => {
          const targetTab = item.getAttribute('data-tab');
          this.switchTab(targetTab);
        });
      });
    },

    switchTab: function(tabName) {
      // Toggle Tab Nav Buttons
      document.querySelectorAll('.tab-item').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-tab') === tabName) {
          btn.classList.add('active');
        }
      });

      // Toggle Tab Panes
      document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.remove('active');
        if (pane.getAttribute('id') === 'tab-' + tabName) {
          pane.classList.add('active');
        }
      });
    },

    // Setup dashboard cards dynamic route clicks
    setupDashboardCards: function() {
      const cards = document.querySelectorAll('.dashboard-card');
      cards.forEach(card => {
        card.addEventListener('click', () => {
          const route = card.getAttribute('data-route');
          window.location.hash = route;
        });
      });
    },

    // Build Quiz
    buildVivaSection: function(vivaQuestions) {
      const container = document.getElementById('viva-container');
      container.innerHTML = "";

      if (!vivaQuestions || vivaQuestions.length === 0) {
        container.innerHTML = `<p class="text-slate-500">No Viva questions loaded for this module.</p>`;
        return;
      }

      vivaQuestions.forEach((item, index) => {
        const card = document.createElement('div');
        card.className = "viva-card";
        
        card.innerHTML = `
          <div class="viva-question">
            <span>Q${index + 1}: ${item.q}</span>
            <button class="viva-toggle-btn" data-index="${index}">Reveal Answer</button>
          </div>
          <div class="viva-answer" id="viva-ans-${index}">
            ${item.a}
          </div>
        `;
        
        container.appendChild(card);
      });

      // Bind toggle clicks
      container.querySelectorAll('.viva-toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = btn.getAttribute('data-index');
          const ans = document.getElementById(`viva-ans-${idx}`);
          if (ans) {
            ans.classList.toggle('active');
            if (ans.classList.contains('active')) {
              btn.innerText = "Hide Answer";
            } else {
              btn.innerText = "Reveal Answer";
            }
          }
        });
      });
    },

    renderMath: function(element) {
      if (!window.katex || !element) return;
      
      const walk = (node) => {
        let child = node.firstChild;
        while (child) {
          if (child.nodeType === 3) { // Text node
            const text = child.nodeValue;
            if (text.includes('$')) {
              let html = text;
              
              // Replace block math $$...$$
              html = html.replace(/\$\$([\s\S]+?)\$\$/g, (match, formula) => {
                try {
                  return window.katex.renderToString(formula.trim(), { displayMode: true, throwOnError: false });
                } catch(e) { return match; }
              });
              
              // Replace inline math $...$
              html = html.replace(/\$([\s\S]+?)\$/g, (match, formula) => {
                try {
                  return window.katex.renderToString(formula.trim(), { displayMode: false, throwOnError: false });
                } catch(e) { return match; }
              });
              
              if (html !== text) {
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = html;
                
                while (tempDiv.firstChild) {
                  node.insertBefore(tempDiv.firstChild, child);
                }
                const next = child.nextSibling;
                node.removeChild(child);
                child = next;
                continue;
              }
            }
          } else if (child.nodeType === 1 && child.tagName !== 'SCRIPT' && child.tagName !== 'STYLE' && child.tagName !== 'NOSCRIPT') {
            walk(child);
          }
          child = child.nextSibling;
        }
      };
      
      walk(element);
    },

    // Toast alert triggers
    showNotification: function(message, type = 'success') {
      const container = document.getElementById('toast-container');
      if (!container) return;

      const toast = document.createElement('div');
      toast.className = `toast ${type}`;
      toast.innerHTML = `
        <span>${message}</span>
        <i class="fas fa-times" style="margin-left:10px; cursor:pointer;" onclick="this.parentElement.remove()"></i>
      `;
      
      container.appendChild(toast);
      
      // Auto fadeout
      setTimeout(() => {
        toast.style.transition = "opacity 0.5s ease, transform 0.5s ease";
        toast.style.opacity = "0";
        toast.style.transform = "translateX(50px)";
        setTimeout(() => toast.remove(), 500);
      }, 3500);
    },

    setupAIChatbot: function() {
      const trigger = document.getElementById('ai-chat-trigger');
      const windowEl = document.getElementById('ai-chat-window');
      const closeBtn = document.getElementById('ai-chat-close');
      const sendBtn = document.getElementById('ai-chat-send-btn');
      const chatInput = document.getElementById('ai-chat-input');
      const messagesContainer = document.getElementById('ai-chat-messages');

      if (!trigger || !windowEl) return;

      // Toggle chat window
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        windowEl.classList.toggle('active');
        // Hide notification dot when opened
        const pulse = trigger.querySelector('.ai-pulse');
        if (pulse) pulse.style.display = 'none';
        if (windowEl.classList.contains('active') && chatInput) {
          chatInput.focus();
        }
      });

      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        windowEl.classList.remove('active');
      });

      // Prevent closing when clicking inside
      windowEl.addEventListener('click', (e) => {
        e.stopPropagation();
      });

      // Close chat when clicking outside
      document.addEventListener('click', () => {
        windowEl.classList.remove('active');
      });

      const appendMessage = (text, sender) => {
        const msg = document.createElement('div');
        msg.className = `chat-message ${sender}`;
        msg.innerHTML = text.replace(/\n/g, '<br>');
        messagesContainer.appendChild(msg);
        
        // Render math formula inside the message
        this.renderMath(msg);
        
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
      };

      const handleSend = () => {
        const query = chatInput.value.trim();
        if (!query) return;

        appendMessage(query, 'user');
        chatInput.value = "";

        // AI Typing indicator simulation
        const typingIndicator = document.createElement('div');
        typingIndicator.className = 'chat-message ai';
        typingIndicator.id = 'ai-typing';
        typingIndicator.innerHTML = '<i class="fas fa-ellipsis-h fa-pulse"></i> AI Tutor is thinking...';
        messagesContainer.appendChild(typingIndicator);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        setTimeout(() => {
          const indicator = document.getElementById('ai-typing');
          if (indicator) indicator.remove();

          let reply = "";
          const lowerQuery = query.toLowerCase();

          if (lowerQuery.includes('alias')) {
            reply = "Aliasing occurs when a signal is sampled below the Nyquist rate ($f_s < 2 f_m$). The higher frequency spectral components fold back into the lower frequency spectrum, causing irreversible overlap and distortion. To prevent this, increase the sampling rate or pass the signal through an anti-aliasing low pass filter before sampling.";
          } else if (lowerQuery.includes('nyquist') || lowerQuery.includes('sampling theorem')) {
            reply = "The Nyquist Theorem states that to recover an analog signal without distortion, the sampling rate $f_s$ must be at least twice the maximum message frequency component $f_m$:\n$$f_s \\ge 2 f_m$$\nIf $f_s = 2 f_m$, it is called the **Nyquist Rate**.";
          } else if (lowerQuery.includes('carson')) {
            reply = "Carson's Rule estimates the transmission bandwidth of a frequency modulated (FM) wave:\n$$BW_{FM} \\approx 2(\\Delta f + f_m)$$\nwhere $\\Delta f$ is the peak frequency deviation and $f_m$ is the maximum frequency of the message signal. Alternatively, using the modulation index $\\beta$:\n$$BW_{FM} \\approx 2(1 + \\beta)f_m$$";
          } else if (lowerQuery.includes('pcm') || lowerQuery.includes('quantiz')) {
            reply = "Pulse Code Modulation (PCM) represents analog signals digitally in three steps:\n1. **Sampling**: Converts continuous signal to discrete-time samples.\n2. **Quantization**: Maps sample amplitudes to the nearest discrete levels ($L$). The step size is $\\Delta = \\frac{2A_m}{L}$.\n3. **Encoding**: Code the levels into a binary serial bitstream of length $n = \\log_2(L)$ bits.";
          } else if (lowerQuery.includes('snr') || lowerQuery.includes('noise')) {
            reply = "Signal-to-Noise Ratio (SNR) is the ratio of signal power $P_s$ to noise power $P_n$, expressed in decibels (dB):\n$$SNR_{dB} = 10 \\log_{10}\\left(\\frac{P_s}{P_n}\\right)$$\nIn PCM, the Signal-to-Quantization Noise Ratio (SQNR) increases by approximately $6\\text{ dB}$ for every additional encoding bit: $SQNR_{dB} \\approx 6.02n + 1.76\\text{ dB}$.";
          } else if (lowerQuery.includes('dsb') || lowerQuery.includes('ssb')) {
            reply = "Standard AM (DSB-TC) is power-inefficient because the carrier, which carries no info, uses up to $66.7\\%$ of total power. Double Sideband Suppressed Carrier (DSB-SC) suppresses the carrier, putting $100\\%$ power into sidebands. Single Sideband Suppressed Carrier (SSB-SC) goes further by suppressing one sideband, saving half the bandwidth ($BW = f_m$ instead of $2f_m$).";
          } else if (lowerQuery.includes('am') || lowerQuery.includes('amplitude mod')) {
            reply = "Amplitude Modulation (AM) varies the amplitude of a carrier wave in proportion to the message wave:\n$$s(t) = A_c [1 + \\mu m_n(t)] \\cos(2\\pi f_c t)$$\nwhere $\\mu = A_m / A_c$ is the modulation index. Undermodulation occurs when $\\mu < 1$, critical when $\\mu = 1$, and overmodulation (distortion) when $\\mu > 1$.";
          } else if (lowerQuery.includes('fm') || lowerQuery.includes('frequency mod')) {
            reply = "Frequency Modulation (FM) varies the instantaneous carrier frequency in proportion to the message voltage:\n$$s(t) = A_c \\cos(2\\pi f_c t + \\beta \\sin(2\\pi f_m t))$$\nwhere $\\beta = \\Delta f / f_m$ is the modulation index. Unlike AM, the total power in FM remains constant at $P_{total} = P_c = A_c^2 / 2$.";
          } else if (lowerQuery.includes('viva') || lowerQuery.includes('quiz') || lowerQuery.includes('help')) {
            reply = "I am ready to help! Ask me anything, for example:\n- *What is the sampling theorem?*\n- *Explain Carson's rule for FM.*\n- *What is the difference between standard AM and DSB-SC?*\n- *Explain quantization noise in PCM.*";
          } else {
            reply = "Interesting question! As an AI Tutor, I specialize in Analog Communication. Could you clarify your question, or ask about AM, FM, Nyquist sampling, PCM steps, or SNR calculation?";
          }

          appendMessage(reply, 'ai');
        }, 1000);
      };

      sendBtn.addEventListener('click', handleSend);
      chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') handleSend();
      });
    }
  };

  // Bootstrap application when document is ready
  document.addEventListener("DOMContentLoaded", () => {
    window.App = App;
    App.init();
  });
})();
