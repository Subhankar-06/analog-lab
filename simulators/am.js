// am.js - Amplitude Modulation Simulator
(function() {
  let charts = {};
  let animationFrameId = null;
  let tOffset = 0;
  let isRunning = true;

  const AMModulator = {
    name: "am",
    
    init: function(container) {
      container.innerHTML = `
        <div class="sim-grid">
          <!-- Control Panel -->
          <div class="glass-panel control-panel">
            <h3 class="panel-title"><i class="fas fa-sliders-h"></i> Parameters</h3>
            
            <div class="control-group">
              <label for="am-type">Modulation Scheme</label>
              <select id="am-type" class="custom-select">
                <option value="standard">Standard AM (DSB-TC)</option>
                <option value="dsbsc">DSB-SC (Suppressed Carrier)</option>
                <option value="ssbsc">SSB-SC (Single Sideband - USB)</option>
              </select>
            </div>

            <div class="control-group">
              <div class="slider-header">
                <span>Message Amplitude (A<sub>m</sub>)</span>
                <span class="value-display" id="am-Am-val">3.0 V</span>
              </div>
              <input type="range" id="am-Am" min="0" max="10" step="0.1" value="3.0" class="custom-slider">
            </div>

            <div class="control-group">
              <div class="slider-header">
                <span>Message Frequency (f<sub>m</sub>)</span>
                <span class="value-display" id="am-fm-val">5 Hz</span>
              </div>
              <input type="range" id="am-fm" min="1" max="20" step="1" value="5" class="custom-slider">
            </div>

            <div class="control-group">
              <div class="slider-header">
                <span>Carrier Amplitude (A<sub>c</sub>)</span>
                <span class="value-display" id="am-Ac-val">5.0 V</span>
              </div>
              <input type="range" id="am-Ac" min="1" max="10" step="0.1" value="5.0" class="custom-slider">
            </div>

            <div class="control-group">
              <div class="slider-header">
                <span>Carrier Frequency (f<sub>c</sub>)</span>
                <span class="value-display" id="am-fc-val">100 Hz</span>
              </div>
              <input type="range" id="am-fc" min="50" max="200" step="5" value="100" class="custom-slider">
            </div>

            <div class="action-buttons" style="margin-top: 1.5rem; display: flex; gap: 0.8rem;">
              <button id="am-run-btn" class="btn btn-secondary" style="flex: 1;"><i class="fas fa-pause"></i> Freeze</button>
              <button id="am-record-btn" class="btn btn-primary" style="flex: 1;"><i class="fas fa-save"></i> Record</button>
            </div>
          </div>

          <!-- Mathematical Calculations Panel -->
          <div class="glass-panel calculations-panel">
            <h3 class="panel-title"><i class="fas fa-calculator"></i> Real-time Calculations</h3>
            <div class="calc-results">
              <div class="calc-item">
                <span class="calc-label">Modulation Index (&mu;):</span>
                <span class="calc-value highlight" id="am-mu-val">0.60</span>
              </div>
              <div class="calc-item">
                <span class="calc-label">Status:</span>
                <span class="calc-value" id="am-status-val">Under Modulation</span>
              </div>
              <div class="calc-item">
                <span class="calc-label">Carrier Power (P<sub>c</sub>):</span>
                <span class="calc-value" id="am-pc-val">12.50 W</span>
              </div>
              <div class="calc-item">
                <span class="calc-label">Total Power (P<sub>t</sub>):</span>
                <span class="calc-value" id="am-pt-val">14.75 W</span>
              </div>
              <div class="calc-item">
                <span class="calc-label">Efficiency (&eta;):</span>
                <span class="calc-value" id="am-eff-val">15.25%</span>
              </div>
            </div>
            
            <div class="equation-box">
              <h4 class="box-title">Modulated Signal Equation</h4>
              <div id="am-equation" class="equation-container"></div>
            </div>
          </div>

          <!-- Graph Panel -->
          <div class="glass-panel graph-panel flex-column">
            <h3 class="panel-title"><i class="fas fa-chart-line"></i> Signal Waveforms</h3>
            
            <div class="chart-container" style="flex: 1; min-height: 180px; margin-bottom: 0.8rem;">
              <canvas id="am-message-chart"></canvas>
            </div>
            <div class="chart-container" style="flex: 1; min-height: 180px; margin-bottom: 0.8rem;">
              <canvas id="am-carrier-chart"></canvas>
            </div>
            <div class="chart-container" style="flex: 1; min-height: 180px;">
              <canvas id="am-modulated-chart"></canvas>
            </div>
          </div>
        </div>
      `;

      this.setupListeners();
      this.initCharts();
      this.startAnimation();
    },

    initCharts: function() {
      const themeColors = window.App ? window.App.getThemeColors() : {
        grid: 'rgba(255, 255, 255, 0.08)',
        text: '#94A3B8',
        message: '#3B82F6',
        carrier: '#F59E0B',
        modulated: '#10B981'
      };

      const chartOptions = (title, color) => ({
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 0 }, // Disable animations for performance during slider drag
        plugins: {
          legend: { display: false },
          title: {
            display: true,
            text: title,
            color: themeColors.text,
            font: { size: 13, weight: 'bold', family: 'Inter' },
            align: 'start',
            padding: { bottom: 5 }
          }
        },
        scales: {
          x: {
            grid: { color: themeColors.grid },
            ticks: { color: themeColors.text, font: { size: 10 } },
            title: { display: true, text: 'Time (s)', color: themeColors.text, font: { size: 10 } }
          },
          y: {
            grid: { color: themeColors.grid },
            ticks: { color: themeColors.text, font: { size: 10 } },
            title: { display: true, text: 'Amplitude (V)', color: themeColors.text, font: { size: 10 } }
          }
        }
      });

      // Clear old charts if existing
      this.destroy();

      const ctxM = document.getElementById('am-message-chart').getContext('2d');
      const ctxC = document.getElementById('am-carrier-chart').getContext('2d');
      const ctxMod = document.getElementById('am-modulated-chart').getContext('2d');

      charts.message = new Chart(ctxM, {
        type: 'line',
        data: { labels: [], datasets: [{ data: [], borderColor: themeColors.message, borderWidth: 1.8, pointRadius: 0, fill: false }] },
        options: chartOptions('Message Signal m(t) = A_m cos(2π f_m t)', themeColors.message)
      });

      charts.carrier = new Chart(ctxC, {
        type: 'line',
        data: { labels: [], datasets: [{ data: [], borderColor: themeColors.carrier, borderWidth: 1.2, pointRadius: 0, fill: false }] },
        options: chartOptions('Carrier Signal c(t) = A_c cos(2π f_c t)', themeColors.carrier)
      });

      charts.modulated = new Chart(ctxMod, {
        type: 'line',
        data: {
          labels: [],
          datasets: [
            { label: 'Envelope+', data: [], borderColor: 'rgba(239, 68, 68, 0.4)', borderWidth: 1, borderDash: [4, 4], pointRadius: 0, fill: false },
            { label: 'Modulated s(t)', data: [], borderColor: themeColors.modulated, borderWidth: 1.5, pointRadius: 0, fill: false },
            { label: 'Envelope-', data: [], borderColor: 'rgba(239, 68, 68, 0.4)', borderWidth: 1, borderDash: [4, 4], pointRadius: 0, fill: false }
          ]
        },
        options: {
          ...chartOptions('Modulated Signal s(t)', themeColors.modulated),
          plugins: {
            legend: { display: false } // Custom handling or no legends
          }
        }
      });
    },

    setupListeners: function() {
      const inputs = ['am-Am', 'am-fm', 'am-Ac', 'am-fc', 'am-type'];
      inputs.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
          el.addEventListener('input', () => {
            this.updateLabels();
            if (!isRunning) {
              this.updateSimulation();
            }
          });
        }
      });

      const runBtn = document.getElementById('am-run-btn');
      if (runBtn) {
        runBtn.addEventListener('click', () => {
          isRunning = !isRunning;
          if (isRunning) {
            runBtn.innerHTML = `<i class="fas fa-pause"></i> Freeze`;
            runBtn.classList.remove('btn-primary');
            runBtn.classList.add('btn-secondary');
          } else {
            runBtn.innerHTML = `<i class="fas fa-play"></i> Run`;
            runBtn.classList.remove('btn-secondary');
            runBtn.classList.add('btn-primary');
          }
        });
      }

      const recBtn = document.getElementById('am-record-btn');
      if (recBtn) {
        recBtn.addEventListener('click', () => {
          this.recordObservation();
        });
      }
    },

    updateLabels: function() {
      document.getElementById('am-Am-val').innerText = parseFloat(document.getElementById('am-Am').value).toFixed(1) + ' V';
      document.getElementById('am-fm-val').innerText = document.getElementById('am-fm').value + ' Hz';
      document.getElementById('am-Ac-val').innerText = parseFloat(document.getElementById('am-Ac').value).toFixed(1) + ' V';
      document.getElementById('am-fc-val').innerText = document.getElementById('am-fc').value + ' Hz';
    },

    updateSimulation: function() {
      const Am = parseFloat(document.getElementById('am-Am').value);
      const fm = parseFloat(document.getElementById('am-fm').value);
      const Ac = parseFloat(document.getElementById('am-Ac').value);
      const fc = parseFloat(document.getElementById('am-fc').value);
      const type = document.getElementById('am-type').value;

      // 1. Calculations
      const mu = Am / Ac;
      let status = "Under Modulation";
      let statusClass = "text-success";
      if (type !== 'standard') {
        status = "Suppressed Carrier";
        statusClass = "text-info";
      } else if (mu > 1) {
        status = "Over Modulation (Distortion)";
        statusClass = "text-danger";
      } else if (mu === 1) {
        status = "Critical Modulation (100%)";
        statusClass = "text-warning";
      }

      const Pc = (Ac * Ac) / 2; // R = 1
      let Pt = Pc;
      let eff = 0;

      if (type === 'standard') {
        Pt = Pc * (1 + (mu * mu) / 2);
        eff = ((mu * mu) / (2 + (mu * mu))) * 100;
      } else if (type === 'dsbsc') {
        Pt = (Am * Am * Ac * Ac) / 4; // Sideband power only
        eff = 100; // All power in sidebands
      } else if (type === 'ssbsc') {
        Pt = (Am * Am * Ac * Ac) / 8; // Single sideband power
        eff = 100; // All power in sideband
      }

      // Update UI elements
      const muEl = document.getElementById('am-mu-val');
      if (type === 'standard') {
        muEl.innerText = mu.toFixed(2);
        muEl.className = "calc-value highlight " + statusClass;
      } else {
        muEl.innerText = "N/A";
        muEl.className = "calc-value text-slate-400";
      }
      
      const statusValEl = document.getElementById('am-status-val');
      statusValEl.innerText = status;
      statusValEl.className = "calc-value " + statusClass;
      
      document.getElementById('am-pc-val').innerText = Pc.toFixed(2) + ' W';
      document.getElementById('am-pt-val').innerText = Pt.toFixed(2) + ' W';
      document.getElementById('am-eff-val').innerText = eff.toFixed(2) + '%';

      // 2. Render Mathematical Equation in KaTeX
      this.renderLaTeXEquation(Am, fm, Ac, fc, type, mu);

      // 3. Generate wave data
      // Plot exactly 2 cycles of message signal: T_max = 2 / f_m
      const tMax = 2 / fm;
      const points = 600;
      const labels = [];
      const msgData = [];
      const carData = [];
      const modData = [];
      const envPosData = [];
      const envNegData = [];

      for (let i = 0; i <= points; i++) {
        const tLabel = (tMax * i) / points;
        labels.push(tLabel.toFixed(4));
        
        const t = tLabel + tOffset;
        
        // Message wave
        const m_t = Am * Math.cos(2 * Math.PI * fm * t);
        msgData.push(m_t);

        // Carrier wave
        const c_t = Ac * Math.cos(2 * Math.PI * fc * t);
        carData.push(c_t);

        // Modulated wave
        let s_t = 0;
        let env_p = 0;
        let env_n = 0;

        if (type === 'standard') {
          s_t = (Ac + m_t) * Math.cos(2 * Math.PI * fc * t);
          env_p = Ac + m_t;
          env_n = -(Ac + m_t);
        } else if (type === 'dsbsc') {
          s_t = m_t * Math.cos(2 * Math.PI * fc * t);
          env_p = Math.abs(m_t);
          env_n = -Math.abs(m_t);
        } else if (type === 'ssbsc') {
          // SSB-SC USB: s(t) = Am*cos(2pi(fc+fm)t)
          s_t = Am * Math.cos(2 * Math.PI * (fc + fm) * t);
          env_p = Am;
          env_n = -Am;
        }

        modData.push(s_t);
        envPosData.push(env_p);
        envNegData.push(env_n);
      }

      // Update Charts
      charts.message.data.labels = labels;
      charts.message.data.datasets[0].data = msgData;
      charts.message.update('none');

      charts.carrier.data.labels = labels;
      charts.carrier.data.datasets[0].data = carData;
      charts.carrier.update('none');

      charts.modulated.data.labels = labels;
      if (type === 'standard') {
        charts.modulated.data.datasets[0].data = envPosData;
        charts.modulated.data.datasets[1].data = modData;
        charts.modulated.data.datasets[2].data = envNegData;
      } else {
        // Suppress envelope display for SSB/DSB as it behaves differently
        charts.modulated.data.datasets[0].data = type === 'dsbsc' ? envPosData : [];
        charts.modulated.data.datasets[1].data = modData;
        charts.modulated.data.datasets[2].data = type === 'dsbsc' ? envNegData : [];
      }
      charts.modulated.update('none');
    },

    renderLaTeXEquation: function(Am, fm, Ac, fc, type, mu) {
      const eqEl = document.getElementById('am-equation');
      if (!eqEl || !window.katex) return;

      let formulaString = "";
      if (type === 'standard') {
        formulaString = `s(t) = [${Ac.toFixed(1)} + ${Am.toFixed(1)}\\cos(2\\pi \\cdot ${fm}t)] \\cos(2\\pi \\cdot ${fc}t) \\\\ = ${Ac.toFixed(1)}[1 + ${mu.toFixed(2)}\\cos(2\\pi \\cdot ${fm}t)] \\cos(2\\pi \\cdot ${fc}t)`;
      } else if (type === 'dsbsc') {
        formulaString = `s(t) = m(t)c(t) = [${Am.toFixed(1)}\\cos(2\\pi \\cdot ${fm}t)] \\cdot [${Ac.toFixed(1)}\\cos(2\\pi \\cdot ${fc}t)] \\\\ = ${(Am*Ac).toFixed(1)}\\cos(2\\pi \\cdot ${fm}t) \\cos(2\\pi \\cdot ${fc}t)`;
      } else if (type === 'ssbsc') {
        formulaString = `s(t) = \\frac{A_m A_c}{2} \\cos(2\\pi(f_c + f_m)t) \\\\ = \\frac{${Am.toFixed(1)} \\times ${Ac.toFixed(1)}}{2} \\cos(2\\pi \\cdot ${fc + fm}t) \\\\ = ${((Am*Ac)/2).toFixed(2)}\\cos(2\\pi \\cdot ${fc + fm}t)`;
      }

      try {
        window.katex.render(formulaString, eqEl, {
          throwOnError: false,
          displayMode: true
        });
      } catch (err) {
        console.error(err);
        eqEl.innerText = formulaString;
      }
    },

    recordObservation: function() {
      if (!window.ExperimentMode) {
        alert("Experiment Mode module is not loaded yet.");
        return;
      }

      const Am = parseFloat(document.getElementById('am-Am').value);
      const fm = parseFloat(document.getElementById('am-fm').value);
      const Ac = parseFloat(document.getElementById('am-Ac').value);
      const fc = parseFloat(document.getElementById('am-fc').value);
      const type = document.getElementById('am-type').value;

      const mu = Am / Ac;
      const Pc = (Ac * Ac) / 2;
      let Pt = Pc;
      let eff = 0;

      if (type === 'standard') {
        Pt = Pc * (1 + (mu * mu) / 2);
        eff = ((mu * mu) / (2 + (mu * mu))) * 100;
      } else {
        Pt = type === 'dsbsc' ? (Am * Am * Ac * Ac) / 4 : (Am * Am * Ac * Ac) / 8;
        eff = 100;
      }

      const params = {
        "Modulation Scheme": type.toUpperCase(),
        "Carrier Amp (Ac)": Ac.toFixed(1) + ' V',
        "Carrier Freq (fc)": fc + ' Hz',
        "Message Amp (Am)": Am.toFixed(1) + ' V',
        "Message Freq (fm)": fm + ' Hz',
        "Modulation Index (μ)": type === 'standard' ? mu.toFixed(2) : 'N/A',
        "Total Power (Pt)": Pt.toFixed(2) + ' W',
        "Efficiency (η)": eff.toFixed(1) + '%'
      };

      window.ExperimentMode.addObservation("am", params);
    },

    startAnimation: function() {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);

      const animate = () => {
        if (!document.getElementById('am-message-chart')) return; // Exit if navigated away
        
        if (isRunning) {
          const fm = parseFloat(document.getElementById('am-fm').value) || 5;
          tOffset += (2 / fm) * 0.003; // Dynamic scroll speed based on frequency
          this.updateSimulation();
        }
        animationFrameId = requestAnimationFrame(animate);
      };

      animate();
    },

    destroy: function() {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
      tOffset = 0;
      isRunning = true;
      Object.keys(charts).forEach(key => {
        if (charts[key]) {
          charts[key].destroy();
        }
      });
      charts = {};
    }
  };

  // Register in Simulators
  if (!window.Simulators) window.Simulators = {};
  window.Simulators.am = AMModulator;
})();
