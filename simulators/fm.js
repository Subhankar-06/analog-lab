// fm.js - Frequency Modulation Simulator
(function() {
  let charts = {};
  let animationFrameId = null;
  let tOffset = 0;
  let isRunning = true;

  const FMModulator = {
    name: "fm",
    
    init: function(container) {
      container.innerHTML = `
        <div class="sim-grid">
          <!-- Control Panel -->
          <div class="glass-panel control-panel">
            <h3 class="panel-title"><i class="fas fa-sliders-h"></i> Parameters</h3>
            
            <div class="control-group">
              <div class="slider-header">
                <span>Message Amplitude (A<sub>m</sub>)</span>
                <span class="value-display" id="fm-Am-val">5.0 V</span>
              </div>
              <input type="range" id="fm-Am" min="0.5" max="10" step="0.5" value="5.0" class="custom-slider">
            </div>

            <div class="control-group">
              <div class="slider-header">
                <span>Message Frequency (f<sub>m</sub>)</span>
                <span class="value-display" id="fm-fm-val">4 Hz</span>
              </div>
              <input type="range" id="fm-fm" min="1" max="15" step="1" value="4" class="custom-slider">
            </div>

            <div class="control-group">
              <div class="slider-header">
                <span>Frequency Sensitivity (k<sub>f</sub>)</span>
                <span class="value-display" id="fm-kf-val">8 Hz/V</span>
              </div>
              <input type="range" id="fm-kf" min="1" max="15" step="1" value="8" class="custom-slider">
            </div>

            <div class="control-group">
              <div class="slider-header">
                <span>Carrier Amplitude (A<sub>c</sub>)</span>
                <span class="value-display" id="fm-Ac-val">5.0 V</span>
              </div>
              <input type="range" id="fm-Ac" min="1" max="10" step="0.1" value="5.0" class="custom-slider">
            </div>

            <div class="control-group">
              <div class="slider-header">
                <span>Carrier Frequency (f<sub>c</sub>)</span>
                <span class="value-display" id="fm-fc-val">80 Hz</span>
              </div>
              <input type="range" id="fm-fc" min="40" max="150" step="5" value="80" class="custom-slider">
            </div>

            <div class="action-buttons" style="margin-top: 1.5rem; display: flex; gap: 0.8rem;">
              <button id="fm-run-btn" class="btn btn-secondary" style="flex: 1;"><i class="fas fa-pause"></i> Freeze</button>
              <button id="fm-record-btn" class="btn btn-primary" style="flex: 1;"><i class="fas fa-save"></i> Record</button>
            </div>
          </div>

          <!-- Mathematical Calculations Panel -->
          <div class="glass-panel calculations-panel">
            <h3 class="panel-title"><i class="fas fa-calculator"></i> Real-time Calculations</h3>
            <div class="calc-results">
              <div class="calc-item">
                <span class="calc-label">Peak Freq Deviation (&Delta;f):</span>
                <span class="calc-value highlight" id="fm-df-val">40.00 Hz</span>
              </div>
              <div class="calc-item">
                <span class="calc-label">Modulation Index (&beta;):</span>
                <span class="calc-value highlight" id="fm-beta-val">10.00</span>
              </div>
              <div class="calc-item">
                <span class="calc-label">Regime:</span>
                <span class="calc-value" id="fm-regime-val">Wideband FM (WBFM)</span>
              </div>
              <div class="calc-item">
                <span class="calc-label">Carson Bandwidth (B<sub>T</sub>):</span>
                <span class="calc-value" id="fm-bw-val">88.00 Hz</span>
              </div>
            </div>
            
            <div class="equation-box">
              <h4 class="box-title">FM Modulated Signal Equation</h4>
              <div id="fm-equation" class="equation-container"></div>
            </div>
          </div>

          <!-- Graph Panel -->
          <div class="glass-panel graph-panel flex-column">
            <h3 class="panel-title"><i class="fas fa-chart-line"></i> Signal Waveforms</h3>
            
            <div class="chart-container" style="flex: 1; min-height: 180px; margin-bottom: 0.8rem;">
              <canvas id="fm-message-chart"></canvas>
            </div>
            <div class="chart-container" style="flex: 1; min-height: 180px; margin-bottom: 0.8rem;">
              <canvas id="fm-carrier-chart"></canvas>
            </div>
            <div class="chart-container" style="flex: 1; min-height: 180px;">
              <canvas id="fm-modulated-chart"></canvas>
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
        modulated: '#8B5CF6' // Purple for FM
      };

      const chartOptions = (title, color) => ({
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 0 },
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

      this.destroy();

      const ctxM = document.getElementById('fm-message-chart').getContext('2d');
      const ctxC = document.getElementById('fm-carrier-chart').getContext('2d');
      const ctxMod = document.getElementById('fm-modulated-chart').getContext('2d');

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
        data: { labels: [], datasets: [{ data: [], borderColor: themeColors.modulated, borderWidth: 1.5, pointRadius: 0, fill: false }] },
        options: chartOptions('FM Modulated Signal s(t) = A_c cos(2π f_c t + &beta; sin(2π f_m t))', themeColors.modulated)
      });
    },

    setupListeners: function() {
      const inputs = ['fm-Am', 'fm-fm', 'fm-kf', 'fm-Ac', 'fm-fc'];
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

      const runBtn = document.getElementById('fm-run-btn');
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

      const recBtn = document.getElementById('fm-record-btn');
      if (recBtn) {
        recBtn.addEventListener('click', () => {
          this.recordObservation();
        });
      }
    },

    updateLabels: function() {
      document.getElementById('fm-Am-val').innerText = parseFloat(document.getElementById('fm-Am').value).toFixed(1) + ' V';
      document.getElementById('fm-fm-val').innerText = document.getElementById('fm-fm').value + ' Hz';
      document.getElementById('fm-kf-val').innerText = document.getElementById('fm-kf').value + ' Hz/V';
      document.getElementById('fm-Ac-val').innerText = parseFloat(document.getElementById('fm-Ac').value).toFixed(1) + ' V';
      document.getElementById('fm-fc-val').innerText = document.getElementById('fm-fc').value + ' Hz';
    },

    updateSimulation: function() {
      const Am = parseFloat(document.getElementById('fm-Am').value);
      const fm = parseFloat(document.getElementById('fm-fm').value);
      const kf = parseFloat(document.getElementById('fm-kf').value);
      const Ac = parseFloat(document.getElementById('fm-Ac').value);
      const fc = parseFloat(document.getElementById('fm-fc').value);

      // Calculations
      const df = kf * Am; // Peak frequency deviation
      const beta = df / fm; // Modulation Index
      const regime = beta <= 0.5 ? "Narrowband FM (NBFM)" : "Wideband FM (WBFM)";
      const bw = 2 * (df + fm); // Carson's Bandwidth

      // Update calculations UI
      document.getElementById('fm-df-val').innerText = df.toFixed(2) + ' Hz';
      document.getElementById('fm-beta-val').innerText = beta.toFixed(2);
      
      const regimeEl = document.getElementById('fm-regime-val');
      regimeEl.innerText = regime;
      regimeEl.className = "calc-value " + (beta <= 0.5 ? "text-info" : "text-violet-400");
      
      document.getElementById('fm-bw-val').innerText = bw.toFixed(2) + ' Hz';

      // Render Equation in LaTeX
      this.renderLaTeXEquation(Am, fm, kf, Ac, fc, beta);

      // Plot exactly 2 cycles of message signal: T_max = 2 / f_m
      const tMax = 2 / fm;
      const points = 700; // More points for detailed FM waves
      const labels = [];
      const msgData = [];
      const carData = [];
      const modData = [];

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

        // Modulated FM wave
        // s(t) = Ac * cos(2 * pi * fc * t + beta * sin(2 * pi * fm * t))
        const s_t = Ac * Math.cos(2 * Math.PI * fc * t + beta * Math.sin(2 * Math.PI * fm * t));
        modData.push(s_t);
      }

      // Update charts
      charts.message.data.labels = labels;
      charts.message.data.datasets[0].data = msgData;
      charts.message.update('none');

      charts.carrier.data.labels = labels;
      charts.carrier.data.datasets[0].data = carData;
      charts.carrier.update('none');

      charts.modulated.data.labels = labels;
      charts.modulated.data.datasets[0].data = modData;
      charts.modulated.update('none');
    },

    renderLaTeXEquation: function(Am, fm, kf, Ac, fc, beta) {
      const eqEl = document.getElementById('fm-equation');
      if (!eqEl || !window.katex) return;

      const formulaString = `s(t) = ${Ac.toFixed(1)} \\cos\\left(2\\pi \\cdot ${fc}t + ${beta.toFixed(2)} \\sin(2\\pi \\cdot ${fm}t)\\right)`;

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

      const Am = parseFloat(document.getElementById('fm-Am').value);
      const fm = parseFloat(document.getElementById('fm-fm').value);
      const kf = parseFloat(document.getElementById('fm-kf').value);
      const Ac = parseFloat(document.getElementById('fm-Ac').value);
      const fc = parseFloat(document.getElementById('fm-fc').value);

      const df = kf * Am;
      const beta = df / fm;
      const bw = 2 * (df + fm);

      const params = {
        "Carrier Amp (Ac)": Ac.toFixed(1) + ' V',
        "Carrier Freq (fc)": fc + ' Hz',
        "Message Amp (Am)": Am.toFixed(1) + ' V',
        "Message Freq (fm)": fm + ' Hz',
        "Sensitivity (kf)": kf + ' Hz/V',
        "Freq Deviation (Δf)": df.toFixed(1) + ' Hz',
        "Modulation Index (β)": beta.toFixed(2),
        "Carson Bandwidth (BT)": bw.toFixed(1) + ' Hz'
      };

      window.ExperimentMode.addObservation("fm", params);
    },

    startAnimation: function() {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);

      const animate = () => {
        if (!document.getElementById('fm-message-chart')) return;
        
        if (isRunning) {
          const fm = parseFloat(document.getElementById('fm-fm').value) || 4;
          tOffset += (2 / fm) * 0.003;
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

  if (!window.Simulators) window.Simulators = {};
  window.Simulators.fm = FMModulator;
})();
