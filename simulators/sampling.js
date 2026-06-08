// sampling.js - Sampling Theorem & Aliasing Simulator
(function() {
  let charts = {};
  let animationFrameId = null;

  function sinc(x) {
    if (Math.abs(x) < 1e-9) return 1.0;
    return Math.sin(Math.PI * x) / (Math.PI * x);
  }

  const SamplingSimulator = {
    name: "sampling",

    init: function(container) {
      container.innerHTML = `
        <div class="sim-grid">
          <!-- Control Panel -->
          <div class="glass-panel control-panel">
            <h3 class="panel-title"><i class="fas fa-sliders-h"></i> Parameters</h3>
            
            <div class="control-group">
              <div class="slider-header">
                <span>Signal 1 Frequency (f<sub>1</sub>)</span>
                <span class="value-display" id="samp-f1-val">10 Hz</span>
              </div>
              <input type="range" id="samp-f1" min="1" max="25" step="1" value="10" class="custom-slider">
            </div>

            <div class="control-group">
              <div class="slider-header">
                <span>Signal 2 Frequency (f<sub>2</sub>)</span>
                <span class="value-display" id="samp-f2-val">0 Hz (Single Tone)</span>
              </div>
              <input type="range" id="samp-f2" min="0" max="25" step="1" value="0" class="custom-slider">
            </div>

            <div class="control-group">
              <div class="slider-header">
                <span>Sampling Frequency (f<sub>s</sub>)</span>
                <span class="value-display" id="samp-fs-val">12 Hz</span>
              </div>
              <input type="range" id="samp-fs" min="2" max="80" step="1" value="12" class="custom-slider">
            </div>

            <div class="action-buttons" style="margin-top: 1.5rem;">
              <button id="samp-record-btn" class="btn btn-primary btn-full"><i class="fas fa-save"></i> Record in Observations</button>
            </div>
          </div>

          <!-- Calculations and Nyquist Status -->
          <div class="glass-panel calculations-panel">
            <h3 class="panel-title"><i class="fas fa-info-circle"></i> Nyquist Analysis</h3>
            <div class="calc-results">
              <div class="calc-item">
                <span class="calc-label">Max Signal Freq (f<sub>max</sub>):</span>
                <span class="calc-value highlight" id="samp-fmax-val">10.00 Hz</span>
              </div>
              <div class="calc-item">
                <span class="calc-label">Nyquist Rate (2f<sub>max</sub>):</span>
                <span class="calc-value highlight" id="samp-fnyq-val">20.00 Hz</span>
              </div>
              <div class="calc-item">
                <span class="calc-label">Sampling Rate (f<sub>s</sub>):</span>
                <span class="calc-value highlight" id="samp-fscalc-val">12.00 Hz</span>
              </div>
              <div class="calc-item">
                <span class="calc-label">Condition:</span>
                <span class="calc-value font-bold" id="samp-cond-val">f<sub>s</sub> < 2f<sub>max</sub></span>
              </div>
              <div class="calc-item" style="grid-column: 1 / -1; border-top: 1px solid rgba(255,255,255,0.06); padding-top: 0.8rem; margin-top: 0.4rem;">
                <span class="calc-label">Sampling Regime:</span>
                <span class="calc-value font-bold" id="samp-regime-val" style="font-size: 1.1rem;">UNDER-SAMPLING (Aliasing)</span>
              </div>
            </div>
            
            <div class="explanation-box" style="margin-top: 1rem;">
              <h4 class="box-title">Aliasing Effects & Recovery</h4>
              <div id="samp-status-text" class="text-sm text-slate-300 leading-relaxed">
                The sampling rate is below the Nyquist limit. High frequencies overlap and fold back as lower frequencies. The reconstructed wave frequency is lower than the input.
              </div>
            </div>
          </div>

          <!-- Graphs -->
          <div class="glass-panel graph-panel flex-column">
            <h3 class="panel-title"><i class="fas fa-chart-line"></i> Sampling and Reconstruction</h3>
            
            <div class="chart-container" style="flex: 1; min-height: 180px; margin-bottom: 0.8rem;">
              <canvas id="samp-original-chart"></canvas>
            </div>
            <div class="chart-container" style="flex: 1; min-height: 180px; margin-bottom: 0.8rem;">
              <canvas id="samp-discrete-chart"></canvas>
            </div>
            <div class="chart-container" style="flex: 1; min-height: 180px;">
              <canvas id="samp-reconstructed-chart"></canvas>
            </div>
          </div>
        </div>
      `;

      this.setupListeners();
      this.initCharts();
      this.updateSimulation();
    },

    initCharts: function() {
      const themeColors = window.App ? window.App.getThemeColors() : {
        grid: 'rgba(255, 255, 255, 0.08)',
        text: '#94A3B8',
        message: '#3B82F6',
        carrier: '#F59E0B',
        modulated: '#10B981'
      };

      const chartOptions = (title) => ({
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
            title: { display: true, text: 'Amplitude (V)', color: themeColors.text, font: { size: 10 } },
            min: -2.2,
            max: 2.2
          }
        }
      });

      this.destroy();

      const ctxO = document.getElementById('samp-original-chart').getContext('2d');
      const ctxD = document.getElementById('samp-discrete-chart').getContext('2d');
      const ctxR = document.getElementById('samp-reconstructed-chart').getContext('2d');

      charts.original = new Chart(ctxO, {
        type: 'line',
        data: { labels: [], datasets: [{ data: [], borderColor: themeColors.message, borderWidth: 1.8, pointRadius: 0, fill: false }] },
        options: chartOptions('Original Continuous Signal x(t)')
      });

      charts.discrete = new Chart(ctxD, {
        type: 'line',
        data: {
          labels: [],
          datasets: [
            {
              label: 'Continuous Signal',
              data: [],
              borderColor: 'rgba(148, 163, 184, 0.25)',
              borderWidth: 1,
              pointRadius: 0,
              fill: false
            },
            {
              label: 'Sampled Points',
              data: [],
              borderColor: themeColors.carrier,
              backgroundColor: themeColors.carrier,
              pointRadius: 3.5,
              pointHitRadius: 6,
              showLine: false,
              fill: false
            }
          ]
        },
        options: {
          ...chartOptions('Discrete Sampled Points x(nTs)'),
          scales: {
            ...chartOptions('Discrete Sampled Points x(nTs)').scales,
            x: {
              ...chartOptions('Discrete Sampled Points x(nTs)').scales.x
            }
          }
        }
      });

      charts.reconstructed = new Chart(ctxR, {
        type: 'line',
        data: { labels: [], datasets: [{ data: [], borderColor: themeColors.modulated, borderWidth: 1.8, pointRadius: 0, fill: false }] },
        options: chartOptions('Reconstructed Signal xr(t) [After Sinc Interpolation Filter]')
      });
    },

    setupListeners: function() {
      const inputs = ['samp-f1', 'samp-f2', 'samp-fs'];
      inputs.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
          el.addEventListener('input', () => {
            this.updateLabels();
            this.updateSimulation();
          });
        }
      });

      const recBtn = document.getElementById('samp-record-btn');
      if (recBtn) {
        recBtn.addEventListener('click', () => {
          this.recordObservation();
        });
      }
    },

    updateLabels: function() {
      const f1 = parseInt(document.getElementById('samp-f1').value);
      const f2 = parseInt(document.getElementById('samp-f2').value);
      const fs = parseInt(document.getElementById('samp-fs').value);

      document.getElementById('samp-f1-val').innerText = f1 + ' Hz';
      document.getElementById('samp-f2-val').innerText = f2 === 0 ? "0 Hz (Single Tone)" : f2 + " Hz";
      document.getElementById('samp-fs-val').innerText = fs + ' Hz';
    },

    updateSimulation: function() {
      const f1 = parseInt(document.getElementById('samp-f1').value);
      const f2 = parseInt(document.getElementById('samp-f2').value);
      const fs = parseInt(document.getElementById('samp-fs').value);

      const fmax = Math.max(f1, f2);
      const fnyq = 2 * fmax;

      // Update UI texts
      document.getElementById('samp-fmax-val').innerText = fmax.toFixed(2) + ' Hz';
      document.getElementById('samp-fnyq-val').innerText = fnyq.toFixed(2) + ' Hz';
      document.getElementById('samp-fscalc-val').innerText = fs.toFixed(2) + ' Hz';

      const condEl = document.getElementById('samp-cond-val');
      const regimeEl = document.getElementById('samp-regime-val');
      const statusTextEl = document.getElementById('samp-status-text');

      if (fs < fnyq) {
        condEl.innerHTML = `f<sub>s</sub> < 2f<sub>max</sub>`;
        condEl.className = "calc-value text-danger";
        regimeEl.innerText = "UNDER-SAMPLING (Aliasing)";
        regimeEl.className = "calc-value text-danger";
        
        // Calculate alias frequency for display
        let aliasText = "";
        if (f2 === 0) {
          const aliasFreq = Math.abs(f1 - Math.round(f1 / fs) * fs);
          aliasText = ` The main signal component will fold back and appear as a false frequency of <strong>${aliasFreq.toFixed(1)} Hz</strong>.`;
        }
        statusTextEl.innerHTML = `The sampling frequency is below the Nyquist rate. High frequencies overlap and masquerade as lower frequencies. The reconstruction filter output is distorted.${aliasText}`;
      } else if (fs === fnyq) {
        condEl.innerHTML = `f<sub>s</sub> = 2f<sub>max</sub>`;
        condEl.className = "calc-value text-warning";
        regimeEl.innerText = "CRITICAL SAMPLING (Nyquist Boundary)";
        regimeEl.className = "calc-value text-warning";
        statusTextEl.innerHTML = `Sampling is performed at exactly the Nyquist rate. In theory, perfect reconstruction is possible, but it requires an ideal brick-wall low-pass filter with infinite roll-off.`;
      } else {
        condEl.innerHTML = `f<sub>s</sub> > 2f<sub>max</sub>`;
        condEl.className = "calc-value text-success";
        regimeEl.innerText = "OVER-SAMPLING (Distortion-Free)";
        regimeEl.className = "calc-value text-success";
        statusTextEl.innerHTML = `The sampling rate is comfortably above the Nyquist rate. The original analog signal can be perfectly recovered using standard, practical low-pass reconstruction filters.`;
      }

      // Waveform computations
      // We plot a fixed time window. Let's make it 0.3 seconds to clearly see 10Hz to 25Hz signals.
      const tMax = 0.3;
      const points = 500;
      
      const labels = [];
      const origData = [];
      
      // Amplitudes: if f2 is 0, Amplitude 1 is 1.0. If f2 > 0, we sum and scale to fit graph
      const A1 = f2 === 0 ? 1.5 : 1.0;
      const A2 = f2 === 0 ? 0.0 : 0.8;

      const evalSignal = (t) => {
        return A1 * Math.cos(2 * Math.PI * f1 * t) + A2 * Math.cos(2 * Math.PI * f2 * t);
      };

      // Generate Continuous Wave labels and data
      for (let i = 0; i <= points; i++) {
        const t = (tMax * i) / points;
        labels.push(t.toFixed(4));
        origData.push(evalSignal(t));
      }

      // Generate Sampled Points
      const Ts = 1 / fs;
      // We want to generate sample indices n such that n*Ts is within [0, tMax], and some padding for interpolation accuracy
      const nMin = -15;
      const nMax = Math.ceil(tMax / Ts) + 15;
      
      const samples = [];
      for (let n = nMin; n <= nMax; n++) {
        const tSample = n * Ts;
        samples.push({
          t: tSample,
          val: evalSignal(tSample)
        });
      }

      // Filter sample points that lie within [0, tMax] to draw on the discrete chart
      const discreteData = [];
      for (let i = 0; i <= points; i++) {
        const t = (tMax * i) / points;
        discreteData.push(null);
      }
      
      // Map sample points to the nearest index in the chart data
      samples.forEach(s => {
        if (s.t >= 0 && s.t <= tMax) {
          const index = Math.round((s.t / tMax) * points);
          if (index >= 0 && index <= points) {
            discreteData[index] = s.val;
          }
        }
      });

      // Whittaker-Shannon Sinc Interpolation for Reconstructed Wave
      const reconData = [];
      for (let i = 0; i <= points; i++) {
        const t = (tMax * i) / points;
        
        let sum = 0;
        samples.forEach(s => {
          // x_r(t) = sum( x(n*Ts) * sinc((t - n*Ts)/Ts) )
          sum += s.val * sinc((t - s.t) / Ts);
        });
        reconData.push(sum);
      }

      // Update charts
      charts.original.data.labels = labels;
      charts.original.data.datasets[0].data = origData;
      charts.original.update('none');

      charts.discrete.data.labels = labels;
      charts.discrete.data.datasets[0].data = origData; // Grey background reference
      charts.discrete.data.datasets[1].data = discreteData; // Sample dots
      charts.discrete.update('none');

      charts.reconstructed.data.labels = labels;
      charts.reconstructed.data.datasets[0].data = reconData;
      charts.reconstructed.update('none');
    },

    recordObservation: function() {
      if (!window.ExperimentMode) {
        alert("Experiment Mode module is not loaded yet.");
        return;
      }

      const f1 = parseInt(document.getElementById('samp-f1').value);
      const f2 = parseInt(document.getElementById('samp-f2').value);
      const fs = parseInt(document.getElementById('samp-fs').value);

      const fmax = Math.max(f1, f2);
      const fnyq = 2 * fmax;
      
      let regime = "UNDER-SAMPLING";
      if (fs > fnyq) regime = "OVER-SAMPLING";
      else if (fs === fnyq) regime = "CRITICAL SAMPLING";

      const params = {
        "Signal 1 Freq (f1)": f1 + ' Hz',
        "Signal 2 Freq (f2)": f2 === 0 ? 'N/A' : f2 + ' Hz',
        "Max Signal Freq (fmax)": fmax + ' Hz',
        "Nyquist Rate (2fmax)": fnyq + ' Hz',
        "Sampling Freq (fs)": fs + ' Hz',
        "Regime": regime
      };

      window.ExperimentMode.addObservation("sampling", params);
    },

    destroy: function() {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
      Object.keys(charts).forEach(key => {
        if (charts[key]) {
          charts[key].destroy();
        }
      });
      charts = {};
    }
  };

  if (!window.Simulators) window.Simulators = {};
  window.Simulators.sampling = SamplingSimulator;
})();
