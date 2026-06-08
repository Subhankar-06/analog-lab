// pcm.js - Pulse Code Modulation Simulator
(function() {
  let charts = {};
  let animationFrameId = null;

  const PCMSimulator = {
    name: "pcm",

    init: function(container) {
      container.innerHTML = `
        <div class="sim-grid">
          <!-- Control Panel -->
          <div class="glass-panel control-panel">
            <h3 class="panel-title"><i class="fas fa-sliders-h"></i> Parameters</h3>
            
            <div class="control-group">
              <div class="slider-header">
                <span>Signal Amplitude (A)</span>
                <span class="value-display" id="pcm-Amp-val">4.0 V</span>
              </div>
              <input type="range" id="pcm-Amp" min="1.0" max="5.0" step="0.5" value="4.0" class="custom-slider">
            </div>

            <div class="control-group">
              <div class="slider-header">
                <span>Signal Frequency (f)</span>
                <span class="value-display" id="pcm-freq-val">2 Hz</span>
              </div>
              <input type="range" id="pcm-freq" min="1" max="6" step="1" value="2" class="custom-slider">
            </div>

            <div class="control-group">
              <div class="slider-header">
                <span>Sampling Frequency (f<sub>s</sub>)</span>
                <span class="value-display" id="pcm-fs-val">20 Hz</span>
              </div>
              <input type="range" id="pcm-fs" min="10" max="40" step="2" value="20" class="custom-slider">
            </div>

            <div class="control-group">
              <div class="slider-header">
                <span>Quantization Bits (n)</span>
                <span class="value-display" id="pcm-bits-val">3 bits</span>
              </div>
              <input type="range" id="pcm-bits" min="2" max="6" step="1" value="3" class="custom-slider">
            </div>

            <div class="action-buttons" style="margin-top: 1.5rem;">
              <button id="pcm-record-btn" class="btn btn-primary btn-full"><i class="fas fa-save"></i> Record in Observations</button>
            </div>
          </div>

          <!-- Mathematical Calculations Panel -->
          <div class="glass-panel calculations-panel">
            <h3 class="panel-title"><i class="fas fa-calculator"></i> PCM Calculations</h3>
            <div class="calc-results">
              <div class="calc-item">
                <span class="calc-label">Levels (L = 2<sup>n</sup>):</span>
                <span class="calc-value highlight" id="pcm-L-val">8</span>
              </div>
              <div class="calc-item">
                <span class="calc-label">Step Size (&Delta;):</span>
                <span class="calc-value highlight" id="pcm-delta-val">1.00 V</span>
              </div>
              <div class="calc-item">
                <span class="calc-label">Quant. Noise Power:</span>
                <span class="calc-value" id="pcm-noise-val">0.083 W</span>
              </div>
              <div class="calc-item">
                <span class="calc-label">Theoretical SQNR:</span>
                <span class="calc-value" id="pcm-sqnr-val">19.82 dB</span>
              </div>
            </div>
            
            <div class="bitstream-box" style="margin-top: 1rem;">
              <h4 class="box-title">Encoded Serial Bitstream</h4>
              <div class="bitstream-container text-xs font-mono" id="pcm-bitstream" style="background: rgba(0,0,0,0.2); padding: 0.6rem; border-radius: 4px; color: var(--color-modulated); word-break: break-all; max-height: 48px; overflow-y: auto;">
                000010100110...
              </div>
            </div>
          </div>

          <!-- Graphs Area -->
          <div class="glass-panel graph-panel flex-column">
            <h3 class="panel-title"><i class="fas fa-chart-line"></i> PCM Waveforms</h3>
            
            <div class="chart-container" style="flex: 1; min-height: 200px; margin-bottom: 0.8rem;">
              <canvas id="pcm-quantized-chart"></canvas>
            </div>
            <div class="chart-container" style="flex: 1; min-height: 200px;">
              <canvas id="pcm-reconstruct-chart"></canvas>
            </div>
          </div>

          <!-- Step-by-step Binary Encoding Table -->
          <div class="glass-panel col-span-2" style="grid-column: 1 / -1; margin-top: 0.5rem;">
            <h3 class="panel-title"><i class="fas fa-table"></i> Step-by-Step Quantization & Encoding Table</h3>
            <div class="table-container" style="max-height: 220px; overflow-y: auto;">
              <table class="observation-table">
                <thead>
                  <tr>
                    <th>Sample #</th>
                    <th>Time (ms)</th>
                    <th>Analog Input (V)</th>
                    <th>Nearest Level Index</th>
                    <th>Quantized Voltage (V)</th>
                    <th>Quantization Error (V)</th>
                    <th>Binary Code</th>
                  </tr>
                </thead>
                <tbody id="pcm-table-body">
                  <!-- Dynamic rows go here -->
                </tbody>
              </table>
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
          legend: { display: true, labels: { color: themeColors.text, font: { size: 10 } } },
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
            min: -5.5,
            max: 5.5
          }
        }
      });

      this.destroy();

      const ctxQ = document.getElementById('pcm-quantized-chart').getContext('2d');
      const ctxR = document.getElementById('pcm-reconstruct-chart').getContext('2d');

      charts.quantized = new Chart(ctxQ, {
        type: 'line',
        data: {
          labels: [],
          datasets: [
            {
              label: 'Analog Input',
              data: [],
              borderColor: themeColors.message,
              borderWidth: 1.5,
              pointRadius: 0,
              fill: false
            },
            {
              label: 'Quantized Staircase',
              data: [],
              borderColor: 'rgba(239, 68, 68, 0.85)',
              borderWidth: 1.8,
              stepped: 'middle',
              pointRadius: 0,
              fill: false
            },
            {
              label: 'Sample Points',
              data: [],
              borderColor: themeColors.carrier,
              backgroundColor: themeColors.carrier,
              pointRadius: 3.5,
              showLine: false,
              fill: false
            }
          ]
        },
        options: chartOptions('Signal Quantization (Decision Grid & Staircase)')
      });

      charts.reconstruct = new Chart(ctxR, {
        type: 'line',
        data: {
          labels: [],
          datasets: [
            {
              label: 'Quantized Staircase',
              data: [],
              borderColor: 'rgba(239, 68, 68, 0.4)',
              borderWidth: 1,
              stepped: 'middle',
              pointRadius: 0,
              fill: false
            },
            {
              label: 'Reconstructed Smooth Signal',
              data: [],
              borderColor: themeColors.modulated,
              borderWidth: 2,
              pointRadius: 0,
              fill: false
            }
          ]
        },
        options: chartOptions('Reconstructed Analog Signal (After Low-Pass Filtering)')
      });
    },

    setupListeners: function() {
      const inputs = ['pcm-Amp', 'pcm-freq', 'pcm-fs', 'pcm-bits'];
      inputs.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
          el.addEventListener('input', () => {
            this.updateLabels();
            this.updateSimulation();
          });
        }
      });

      const recBtn = document.getElementById('pcm-record-btn');
      if (recBtn) {
        recBtn.addEventListener('click', () => {
          this.recordObservation();
        });
      }
    },

    updateLabels: function() {
      document.getElementById('pcm-Amp-val').innerText = parseFloat(document.getElementById('pcm-Amp').value).toFixed(1) + ' V';
      document.getElementById('pcm-freq-val').innerText = document.getElementById('pcm-freq').value + ' Hz';
      document.getElementById('pcm-fs-val').innerText = document.getElementById('pcm-fs').value + ' Hz';
      document.getElementById('pcm-bits-val').innerText = document.getElementById('pcm-bits').value + ' bits';
    },

    updateSimulation: function() {
      const A = parseFloat(document.getElementById('pcm-Amp').value);
      const f = parseFloat(document.getElementById('pcm-freq').value);
      const fs = parseFloat(document.getElementById('pcm-fs').value);
      const n = parseInt(document.getElementById('pcm-bits').value);

      // 1. Calculations
      const L = Math.pow(2, n);
      
      // Let's quantize over the absolute limits [-5, 5] so the grid stays stable,
      // or over the range of the input signal [-A, A].
      // For ECE virtual labs, standard PCM quantizes over the input dynamic range [-A, A], or full scale [-5, 5].
      // Quantizing over full scale [-5, 5] is better because it shows clipping if the signal goes out of bounds,
      // but quantizing over [-A, A] shows perfect step division.
      // Let's quantize over the range [-A, A] for maximum resolution demonstration,
      // meaning step size delta = 2A / L.
      const delta = (2 * A) / L;
      const noisePower = (delta * delta) / 12;
      const sqnr = 1.76 + 6.02 * n; // for sinusoidal signal

      document.getElementById('pcm-L-val').innerText = L;
      document.getElementById('pcm-delta-val').innerText = delta.toFixed(3) + ' V';
      document.getElementById('pcm-noise-val').innerText = noisePower.toFixed(4) + ' W';
      document.getElementById('pcm-sqnr-val').innerText = sqnr.toFixed(2) + ' dB';

      // 2. Compute representation levels (Mid-Rise uniform quantization)
      // Level i represents center of the step: q_i = -A + (i + 0.5) * delta
      const repLevels = [];
      for (let i = 0; i < L; i++) {
        repLevels.push(-A + (i + 0.5) * delta);
      }

      // Quantization function
      const quantize = (val) => {
        // Clamp to range [-A, A]
        let v = Math.max(-A, Math.min(A, val));
        // Find nearest level
        let levelIndex = Math.floor((v + A) / delta);
        if (levelIndex >= L) levelIndex = L - 1;
        if (levelIndex < 0) levelIndex = 0;
        return {
          index: levelIndex,
          val: repLevels[levelIndex]
        };
      };

      // 3. Generate waveforms
      const tMax = 0.5; // Plotting window
      const points = 500;
      const labels = [];
      const analogData = [];
      const quantizedStaircase = [];
      
      // Time step
      for (let i = 0; i <= points; i++) {
        const t = (tMax * i) / points;
        labels.push(t.toFixed(4));
        const val = A * Math.sin(2 * Math.PI * f * t);
        analogData.push(val);
        quantizedStaircase.push(quantize(val).val);
      }

      // 4. Generate sample points
      const Ts = 1 / fs;
      const samplePointsCount = Math.floor(tMax / Ts);
      const sampledData = Array(points + 1).fill(null);
      const tableData = [];
      let bitstream = "";

      for (let s = 0; s <= samplePointsCount; s++) {
        const tSample = s * Ts;
        const index = Math.round((tSample / tMax) * points);
        
        if (index >= 0 && index <= points) {
          const val = A * Math.sin(2 * Math.PI * f * tSample);
          const q = quantize(val);
          sampledData[index] = q.val;

          // Convert index to binary codeword
          const binaryCode = q.index.toString(2).padStart(n, '0');
          bitstream += binaryCode + " ";

          // Add to table data
          tableData.push({
            num: s + 1,
            time: (tSample * 1000).toFixed(1), // in ms
            analog: val.toFixed(3),
            level: q.index,
            quantized: q.val.toFixed(3),
            error: (q.val - val).toFixed(3),
            binary: binaryCode
          });
        }
      }

      document.getElementById('pcm-bitstream').innerText = bitstream.trim();

      // 5. Populate Table
      const tableBody = document.getElementById('pcm-table-body');
      tableBody.innerHTML = tableData.map(row => `
        <tr>
          <td>${row.num}</td>
          <td>${row.time} ms</td>
          <td>${row.analog}</td>
          <td>${row.level}</td>
          <td>${row.quantized}</td>
          <td class="${Math.abs(parseFloat(row.error)) > (delta/2.1) ? 'text-rose-500 font-bold' : 'text-slate-400'}">${row.error}</td>
          <td class="font-mono text-emerald-400 font-bold">${row.binary}</td>
        </tr>
      `).join('');

      // 6. Smooth reconstruction simulation
      // Reconstructed signal is smoothed via low pass filter. In our simulator, we can simulate
      // LPF smoothing by passing the staircase values through a rolling average filter,
      // or running sinc interpolation on the sampled points (which is what we did in sampling!).
      // Sinc interpolation on these samples:
      const reconData = [];
      const samplesList = [];
      for (let s = -5; s <= samplePointsCount + 5; s++) {
        const tSample = s * Ts;
        const val = A * Math.sin(2 * Math.PI * f * tSample);
        const q = quantize(val);
        samplesList.push({ t: tSample, val: q.val });
      }

      for (let i = 0; i <= points; i++) {
        const t = (tMax * i) / points;
        let sum = 0;
        samplesList.forEach(s => {
          sum += s.val * sinc((t - s.t) / Ts);
        });
        reconData.push(sum);
      }

      // Draw custom Gridlines matching representation levels in Chart.js
      // We can update the ticks on the y-axis dynamically to show quantization levels!
      const tickValues = repLevels.map(v => parseFloat(v.toFixed(3)));
      charts.quantized.options.scales.y.ticks.callback = function(value) {
        if (tickValues.includes(value)) {
          return value.toFixed(2) + ` (L${repLevels.indexOf(repLevels.find(x => Math.abs(x - value) < 0.01))})`;
        }
        return '';
      };
      
      // Let's set the y-axis ticks explicitly
      charts.quantized.options.scales.y.afterBuildTicks = function(scale) {
        scale.ticks = tickValues.map(v => ({ value: v, label: v.toFixed(2) }));
      };
      charts.quantized.options.scales.y.min = -A - (delta * 0.5);
      charts.quantized.options.scales.y.max = A + (delta * 0.5);

      // Update charts
      charts.quantized.data.labels = labels;
      charts.quantized.data.datasets[0].data = analogData; // Original
      charts.quantized.data.datasets[1].data = quantizedStaircase; // Staircase
      charts.quantized.data.datasets[2].data = sampledData; // Samples
      charts.quantized.update('none');

      charts.reconstruct.data.labels = labels;
      charts.reconstruct.data.datasets[0].data = quantizedStaircase;
      charts.reconstruct.data.datasets[1].data = reconData;
      charts.reconstruct.update('none');
    },

    recordObservation: function() {
      if (!window.ExperimentMode) {
        alert("Experiment Mode module is not loaded yet.");
        return;
      }

      const A = parseFloat(document.getElementById('pcm-Amp').value);
      const f = parseFloat(document.getElementById('pcm-freq').value);
      const fs = parseFloat(document.getElementById('pcm-fs').value);
      const n = parseInt(document.getElementById('pcm-bits').value);

      const L = Math.pow(2, n);
      const delta = (2 * A) / L;
      const noisePower = (delta * delta) / 12;
      const sqnr = 1.76 + 6.02 * n;

      const params = {
        "Signal Amp (A)": A.toFixed(1) + ' V',
        "Signal Freq (f)": f + ' Hz',
        "Sampling Freq (fs)": fs + ' Hz',
        "Encoding Bits (n)": n + ' bits',
        "Levels (L)": L,
        "Step Size (Δ)": delta.toFixed(3) + ' V',
        "Quant Noise": noisePower.toFixed(4) + ' W',
        "SQNR (dB)": sqnr.toFixed(2) + ' dB'
      };

      window.ExperimentMode.addObservation("pcm", params);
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

  function sinc(x) {
    if (Math.abs(x) < 1e-9) return 1.0;
    return Math.sin(Math.PI * x) / (Math.PI * x);
  }

  if (!window.Simulators) window.Simulators = {};
  window.Simulators.pcm = PCMSimulator;
})();
