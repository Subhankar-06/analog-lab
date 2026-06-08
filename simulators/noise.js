// noise.js - Noise & SNR Analyzer Simulator
(function() {
  let charts = {};
  let animationFrameId = null;
  let tOffset = 0;
  let isRunning = true;

  // Box-Muller transform for generating AWGN
  function randomGaussian(mean = 0, stddev = 1) {
    let u = 0, v = 0;
    while(u === 0) u = Math.random();
    while(v === 0) v = Math.random();
    return mean + stddev * Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }

  const NoiseAnalyzer = {
    name: "noise",

    init: function(container) {
      container.innerHTML = `
        <div class="sim-grid">
          <!-- Control Panel -->
          <div class="glass-panel control-panel">
            <h3 class="panel-title"><i class="fas fa-sliders-h"></i> Parameters</h3>
            
            <div class="control-group">
              <label for="noise-sig-type">Signal Profile</label>
              <select id="noise-sig-type" class="custom-select">
                <option value="sine">Pure Sinusoid</option>
                <option value="am">AM Modulated Wave</option>
              </select>
            </div>

            <div class="control-group">
              <div class="slider-header">
                <span>Signal Amplitude (A)</span>
                <span class="value-display" id="noise-Amp-val">5.0 V</span>
              </div>
              <input type="range" id="noise-Amp" min="1.0" max="10.0" step="0.5" value="5.0" class="custom-slider">
            </div>

            <div class="control-group">
              <div class="slider-header">
                <span>Signal Frequency (f)</span>
                <span class="value-display" id="noise-freq-val">5 Hz</span>
              </div>
              <input type="range" id="noise-freq" min="1" max="20" step="1" value="5" class="custom-slider">
            </div>

            <div class="control-group">
              <div class="slider-header">
                <span>Noise Level (Std Dev - &sigma;)</span>
                <span class="value-display" id="noise-sigma-val">1.5 V</span>
              </div>
              <input type="range" id="noise-sigma" min="0.0" max="6.0" step="0.1" value="1.5" class="custom-slider">
            </div>

            <div class="action-buttons" style="margin-top: 1.5rem; display: flex; gap: 0.8rem;">
              <button id="noise-run-btn" class="btn btn-secondary" style="flex: 1;"><i class="fas fa-pause"></i> Freeze</button>
              <button id="noise-record-btn" class="btn btn-primary" style="flex: 1;"><i class="fas fa-save"></i> Record</button>
            </div>
          </div>

          <!-- SNR Calculations -->
          <div class="glass-panel calculations-panel">
            <h3 class="panel-title"><i class="fas fa-chart-bar"></i> SNR & Power Analysis</h3>
            <div class="calc-results" style="margin-bottom: 0.5rem;">
              <div class="calc-item">
                <span class="calc-label">Signal Power (P<sub>s</sub>):</span>
                <span class="calc-value highlight" id="noise-ps-val">12.50 W</span>
              </div>
              <div class="calc-item">
                <span class="calc-label">Noise Power (P<sub>n</sub>):</span>
                <span class="calc-value highlight text-rose-400" id="noise-pn-val">2.25 W</span>
              </div>
              <div class="calc-item" style="grid-column: 1 / -1; border-top: 1px solid rgba(255,255,255,0.06); padding-top: 0.5rem;">
                <span class="calc-label">SNR (Linear):</span>
                <span class="calc-value" id="noise-snr-lin-val">5.56</span>
              </div>
              <div class="calc-item">
                <span class="calc-label">SNR (dB):</span>
                <span class="calc-value font-bold" id="noise-snr-db-val" style="font-size: 1.2rem; color: #10B981;">7.45 dB</span>
              </div>
            </div>
            
            <div style="flex: 1; min-height: 120px; position: relative; margin-top: 0.5rem;">
              <canvas id="noise-power-chart"></canvas>
            </div>
          </div>

          <!-- Waveform Graphs -->
          <div class="glass-panel graph-panel flex-column">
            <h3 class="panel-title"><i class="fas fa-wave-square"></i> Waveform Comparison</h3>
            
            <div class="chart-container" style="flex: 1; min-height: 160px; margin-bottom: 0.6rem;">
              <canvas id="noise-clean-chart"></canvas>
            </div>
            <div class="chart-container" style="flex: 1; min-height: 160px; margin-bottom: 0.6rem;">
              <canvas id="noise-only-chart"></canvas>
            </div>
            <div class="chart-container" style="flex: 1; min-height: 160px;">
              <canvas id="noise-corrupted-chart"></canvas>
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
        animation: { duration: 0 },
        plugins: {
          legend: { display: false },
          title: {
            display: true,
            text: title,
            color: themeColors.text,
            font: { size: 12, weight: 'bold', family: 'Inter' },
            align: 'start',
            padding: { bottom: 3 }
          }
        },
        scales: {
          x: {
            grid: { color: themeColors.grid },
            ticks: { color: themeColors.text, font: { size: 9 } },
            title: { display: true, text: 'Time (s)', color: themeColors.text, font: { size: 9 } }
          },
          y: {
            grid: { color: themeColors.grid },
            ticks: { color: themeColors.text, font: { size: 9 } },
            title: { display: true, text: 'Amplitude (V)', color: themeColors.text, font: { size: 9 } },
            min: -16,
            max: 16
          }
        }
      });

      this.destroy();

      const ctxC = document.getElementById('noise-clean-chart').getContext('2d');
      const ctxN = document.getElementById('noise-only-chart').getContext('2d');
      const ctxCorr = document.getElementById('noise-corrupted-chart').getContext('2d');
      const ctxP = document.getElementById('noise-power-chart').getContext('2d');

      charts.clean = new Chart(ctxC, {
        type: 'line',
        data: { labels: [], datasets: [{ data: [], borderColor: themeColors.message, borderWidth: 1.8, pointRadius: 0, fill: false }] },
        options: chartOptions('Original Clean Signal s(t)', themeColors.message)
      });

      charts.noiseOnly = new Chart(ctxN, {
        type: 'line',
        data: { labels: [], datasets: [{ data: [], borderColor: 'rgba(244, 63, 94, 0.65)', borderWidth: 1.0, pointRadius: 0, fill: false }] },
        options: chartOptions('Additive White Gaussian Noise n(t)', 'rgba(244, 63, 94, 0.65)')
      });

      charts.corrupted = new Chart(ctxCorr, {
        type: 'line',
        data: { labels: [], datasets: [{ data: [], borderColor: themeColors.modulated, borderWidth: 1.5, pointRadius: 0, fill: false }] },
        options: chartOptions('Noisy Signal y(t) = s(t) + n(t)', themeColors.modulated)
      });

      charts.powerBar = new Chart(ctxP, {
        type: 'bar',
        data: {
          labels: ['Signal Power (Ps)', 'Noise Power (Pn)'],
          datasets: [{
            data: [0, 0],
            backgroundColor: [themeColors.message, 'rgba(244, 63, 94, 0.85)'],
            borderColor: ['#2563EB', '#E11D48'],
            borderWidth: 1,
            borderRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: { duration: 0 },
          plugins: {
            legend: { display: false }
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: themeColors.text, font: { size: 10 } } },
            y: {
              grid: { color: themeColors.grid },
              ticks: { color: themeColors.text, font: { size: 9 } },
              title: { display: true, text: 'Power (Watts)', color: themeColors.text, font: { size: 9 } }
            }
          }
        }
      });
    },

    setupListeners: function() {
      const inputs = ['noise-Amp', 'noise-freq', 'noise-sigma', 'noise-sig-type'];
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

      const runBtn = document.getElementById('noise-run-btn');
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

      const recBtn = document.getElementById('noise-record-btn');
      if (recBtn) {
        recBtn.addEventListener('click', () => {
          this.recordObservation();
        });
      }
    },

    updateLabels: function() {
      document.getElementById('noise-Amp-val').innerText = parseFloat(document.getElementById('noise-Amp').value).toFixed(1) + ' V';
      document.getElementById('noise-freq-val').innerText = document.getElementById('noise-freq').value + ' Hz';
      document.getElementById('noise-sigma-val').innerText = parseFloat(document.getElementById('noise-sigma').value).toFixed(1) + ' V';
    },

    updateSimulation: function() {
      const A = parseFloat(document.getElementById('noise-Amp').value);
      const f = parseFloat(document.getElementById('noise-freq').value);
      const sigma = parseFloat(document.getElementById('noise-sigma').value);
      const sigType = document.getElementById('noise-sig-type').value;

      const tMax = 0.4;
      const points = 500;
      const labels = [];
      const cleanData = [];
      const noiseData = [];
      const corruptedData = [];

      let sumSigPower = 0;
      let sumNoisePower = 0;

      // Seed the random number generator if we want stationary plots
      let seed = 42;
      function seededRandom() {
        const x = Math.sin(seed++) * 10000;
        return x - Math.floor(x);
      }

      function seededRandomGaussian(mean = 0, stddev = 1) {
        let u = 0, v = 0;
        while(u === 0) u = seededRandom();
        while(v === 0) v = seededRandom();
        return mean + stddev * Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
      }

      for (let i = 0; i <= points; i++) {
        const tLabel = (tMax * i) / points;
        labels.push(tLabel.toFixed(4));
        
        const t = tLabel + tOffset;

        // Evaluate clean signal
        let s_t = 0;
        if (sigType === 'sine') {
          s_t = A * Math.sin(2 * Math.PI * f * t);
        } else {
          // Standard AM wave with carrier=80Hz, message=5Hz, Am=A/2, Ac=A/2
          const Am = A / 2;
          const Ac = A / 2;
          const fm = 5;
          const fc = 80;
          s_t = (Ac + Am * Math.cos(2 * Math.PI * fm * t)) * Math.cos(2 * Math.PI * fc * t);
        }
        cleanData.push(s_t);
        sumSigPower += s_t * s_t;

        // Noise (Dynamic jitter when running, locked when frozen)
        const n_t = sigma === 0 ? 0 : (isRunning ? randomGaussian(0, sigma) : seededRandomGaussian(0, sigma));
        noiseData.push(n_t);
        sumNoisePower += n_t * n_t;

        // Corrupted
        corruptedData.push(s_t + n_t);
      }

      // Compute numerical powers
      const Ps = sumSigPower / (points + 1);
      const Pn = sumNoisePower / (points + 1);
      
      const snrLinear = Pn === 0 ? Infinity : Ps / Pn;
      const snrDB = Pn === 0 ? 99.99 : 10 * Math.log10(snrLinear);

      // Update UI texts
      document.getElementById('noise-ps-val').innerText = Ps.toFixed(3) + ' W';
      document.getElementById('noise-pn-val').innerText = Pn.toFixed(3) + ' W';
      document.getElementById('noise-snr-lin-val').innerText = Pn === 0 ? '∞' : snrLinear.toFixed(2);
      
      const snrDbEl = document.getElementById('noise-snr-db-val');
      if (Pn === 0) {
        snrDbEl.innerText = "∞ dB";
        snrDbEl.style.color = "#10B981";
      } else {
        snrDbEl.innerText = snrDB.toFixed(2) + " dB";
        if (snrDB > 10) snrDbEl.style.color = "#10B981"; // Excellent
        else if (snrDB >= 0) snrDbEl.style.color = "#F59E0B"; // Moderate
        else snrDbEl.style.color = "#EF4444"; // Bad
      }

      // Update charts y-axis range based on Signal Amplitude and Noise Std Dev to avoid clipping
      const maxVal = Math.max(A + (3 * sigma), 6);
      const minMax = Math.ceil(maxVal / 2) * 2; // Nice even rounding

      [charts.clean, charts.noiseOnly, charts.corrupted].forEach(chart => {
        chart.options.scales.y.min = -minMax;
        chart.options.scales.y.max = minMax;
      });

      // Update clean chart
      charts.clean.data.labels = labels;
      charts.clean.data.datasets[0].data = cleanData;
      charts.clean.update('none');

      // Update noise-only chart
      charts.noiseOnly.data.labels = labels;
      charts.noiseOnly.data.datasets[0].data = noiseData;
      charts.noiseOnly.update('none');

      // Update corrupted chart
      charts.corrupted.data.labels = labels;
      charts.corrupted.data.datasets[0].data = corruptedData;
      charts.corrupted.update('none');

      // Update power bar chart
      charts.powerBar.data.datasets[0].data = [Ps, Pn];
      // Adjust scale of bar chart dynamically
      charts.powerBar.options.scales.y.max = Math.max(Ps, Pn) * 1.15;
      charts.powerBar.update('none');
    },

    recordObservation: function() {
      if (!window.ExperimentMode) {
        alert("Experiment Mode module is not loaded yet.");
        return;
      }

      const A = parseFloat(document.getElementById('noise-Amp').value);
      const f = parseFloat(document.getElementById('noise-freq').value);
      const sigma = parseFloat(document.getElementById('noise-sigma').value);
      const sigType = document.getElementById('noise-sig-type').value;

      // Gather current computed values directly from UI
      const PsText = document.getElementById('noise-ps-val').innerText;
      const PnText = document.getElementById('noise-pn-val').innerText;
      const snrDbText = document.getElementById('noise-snr-db-val').innerText;

      const params = {
        "Signal Type": sigType === 'sine' ? 'Sinusoid' : 'AM Wave',
        "Signal Amp (A)": A.toFixed(1) + ' V',
        "Signal Freq (f)": f + ' Hz',
        "Noise Level (σ)": sigma.toFixed(1) + ' V',
        "Signal Power (Ps)": PsText,
        "Noise Power (Pn)": PnText,
        "SNR (dB)": snrDbText
      };

      window.ExperimentMode.addObservation("noise", params);
    },

    startAnimation: function() {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);

      const animate = () => {
        if (!document.getElementById('noise-clean-chart')) return;

        if (isRunning) {
          const f = parseFloat(document.getElementById('noise-freq').value) || 5;
          tOffset += (1 / f) * 0.003;
          this.updateSimulation();
        } else {
          // Even if frozen, we need to refresh the noise bar charts if elements changes
          // But sliders update it directly, so we just run a slow check or idle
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
  window.Simulators.noise = NoiseAnalyzer;
})();
