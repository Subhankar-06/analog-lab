// calculators.js - Bandwidth and Modulation Index Calculators
(function() {
  let charts = {};
  let canvasAnimationId = null;
  let isRunning = true;

  const Calculators = {
    // ----------------------------------------------------
    // BANDWIDTH CALCULATOR MODULE
    // ----------------------------------------------------
    bw_calc: {
      name: "bw_calc",
      init: function(container) {
        container.innerHTML = `
          <div class="sim-grid">
            <!-- Control Panel -->
            <div class="glass-panel control-panel">
              <h3 class="panel-title"><i class="fas fa-calculator"></i> Design Parameters</h3>
              
              <div class="control-group">
                <label for="bw-fc">Carrier Frequency (f<sub>c</sub>)</label>
                <div class="input-with-unit">
                  <input type="number" id="bw-fc" value="1000" min="50" max="10000" class="custom-input">
                  <span class="unit">kHz</span>
                </div>
              </div>

              <div class="control-group">
                <label for="bw-fm">Modulating Frequency (f<sub>m</sub>)</label>
                <div class="input-with-unit">
                  <input type="number" id="bw-fm" value="5" min="0.1" max="1000" step="0.1" class="custom-input">
                  <span class="unit">kHz</span>
                </div>
              </div>

              <div class="control-group">
                <label for="bw-df">FM Frequency Deviation (&Delta;f)</label>
                <div class="input-with-unit">
                  <input type="number" id="bw-df" value="75" min="1" max="5000" class="custom-input">
                  <span class="unit">kHz</span>
                </div>
              </div>

              <div class="action-buttons" style="margin-top: 1.5rem;">
                <button id="bw-record-btn" class="btn btn-primary btn-full"><i class="fas fa-save"></i> Record in Observations</button>
              </div>
            </div>

            <!-- Mathematical Walkthrough -->
            <div class="glass-panel calculations-panel">
              <h3 class="panel-title"><i class="fas fa-list-ol"></i> Step-by-Step Analysis</h3>
              
              <div class="scroll-container" style="max-height: 400px; overflow-y: auto; padding-right: 0.5rem;">
                <div class="equation-box" style="margin-bottom: 0.8rem;">
                  <h4 class="box-title">1. AM & DSB-SC Bandwidth</h4>
                  <div id="bw-am-eq" class="eq-display text-sm"></div>
                  <p class="text-xs text-slate-400 mt-1">Requires double the modulating frequency because of symmetric sidebands.</p>
                </div>

                <div class="equation-box" style="margin-bottom: 0.8rem;">
                  <h4 class="box-title">2. SSB-SC Bandwidth</h4>
                  <div id="bw-ssb-eq" class="eq-display text-sm"></div>
                  <p class="text-xs text-slate-400 mt-1">Saves 50% spectrum by suppressing one sideband and the carrier.</p>
                </div>

                <div class="equation-box">
                  <h4 class="box-title">3. FM Bandwidth (Carson's Rule)</h4>
                  <div id="bw-fm-eq" class="eq-display text-sm"></div>
                  <p class="text-xs text-slate-400 mt-1">Approximates spectrum containing 98% of total power.</p>
                </div>
              </div>
            </div>

            <!-- Spectrum Graph -->
            <div class="glass-panel graph-panel flex-column">
              <h3 class="panel-title"><i class="fas fa-chart-bar"></i> Bandwidth Comparison</h3>
              <div style="flex: 1; min-height: 250px; position: relative;">
                <canvas id="bw-comparison-chart"></canvas>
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

        const ctx = document.getElementById('bw-comparison-chart').getContext('2d');
        
        charts.bwBar = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: ['SSB-SC', 'Standard AM / DSB-SC', 'FM (Carson)'],
            datasets: [{
              data: [0, 0, 0],
              backgroundColor: ['#10B981', '#3B82F6', '#8B5CF6'],
              borderColor: ['#059669', '#2563EB', '#7C3AED'],
              borderWidth: 1,
              borderRadius: 4,
              barThickness: 45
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
              x: { grid: { display: false }, ticks: { color: themeColors.text, font: { size: 11, weight: 'bold' } } },
              y: {
                grid: { color: themeColors.grid },
                ticks: { color: themeColors.text, font: { size: 10 } },
                title: { display: true, text: 'Bandwidth (kHz)', color: themeColors.text, font: { size: 10 } }
              }
            }
          }
        });
      },

      setupListeners: function() {
        const inputs = ['bw-fc', 'bw-fm', 'bw-df'];
        inputs.forEach(id => {
          const el = document.getElementById(id);
          if (el) {
            el.addEventListener('input', () => this.updateSimulation());
          }
        });

        const recBtn = document.getElementById('bw-record-btn');
        if (recBtn) {
          recBtn.addEventListener('click', () => this.recordObservation());
        }
      },

      updateSimulation: function() {
        const fc = parseFloat(document.getElementById('bw-fc').value) || 1000;
        const fm = parseFloat(document.getElementById('bw-fm').value) || 5;
        const df = parseFloat(document.getElementById('bw-df').value) || 75;

        const bwAM = 2 * fm;
        const bwSSB = fm;
        const bwFM = 2 * (df + fm);
        const beta = df / fm;

        // Render Equations via KaTeX
        if (window.katex) {
          const amEq = document.getElementById('bw-am-eq');
          const ssbEq = document.getElementById('bw-ssb-eq');
          const fmEq = document.getElementById('bw-fm-eq');

          if (amEq) {
            window.katex.render(`B_{\\text{AM}} = 2 f_m = 2 \\times ${fm}\\text{ kHz} = ${bwAM.toFixed(1)}\\text{ kHz}`, amEq);
          }
          if (ssbEq) {
            window.katex.render(`B_{\\text{SSB}} = f_m = ${fm}\\text{ kHz} = ${bwSSB.toFixed(1)}\\text{ kHz}`, ssbEq);
          }
          if (fmEq) {
            window.katex.render(`\\beta = \\frac{\\Delta f}{f_m} = \\frac{${df}}{${fm}} = ${beta.toFixed(2)} \\\\ B_{\\text{FM}} = 2(\\Delta f + f_m) = 2(${df} + ${fm}) = ${bwFM.toFixed(1)}\\text{ kHz}`, fmEq);
          }
        }

        // Update Chart
        if (charts.bwBar) {
          charts.bwBar.data.datasets[0].data = [bwSSB, bwAM, bwFM];
          charts.bwBar.options.scales.y.max = bwFM * 1.12;
          charts.bwBar.update('none');
        }
      },

      recordObservation: function() {
        if (!window.ExperimentMode) {
          alert("Experiment Mode is not loaded.");
          return;
        }

        const fc = parseFloat(document.getElementById('bw-fc').value) || 1000;
        const fm = parseFloat(document.getElementById('bw-fm').value) || 5;
        const df = parseFloat(document.getElementById('bw-df').value) || 75;

        const bwAM = 2 * fm;
        const bwSSB = fm;
        const bwFM = 2 * (df + fm);

        const params = {
          "Carrier Freq (fc)": fc + ' kHz',
          "Message Freq (fm)": fm + ' kHz',
          "FM Deviation (Δf)": df + ' kHz',
          "SSB Bandwidth": bwSSB.toFixed(1) + ' kHz',
          "AM Bandwidth": bwAM.toFixed(1) + ' kHz',
          "FM Bandwidth": bwFM.toFixed(1) + ' kHz'
        };

        window.ExperimentMode.addObservation("bw_calc", params);
      },

      destroy: function() {
        if (charts.bwBar) {
          charts.bwBar.destroy();
          charts.bwBar = null;
        }
      }
    },

    // ----------------------------------------------------
    // MODULATION INDEX CALCULATOR MODULE
    // ----------------------------------------------------
    mod_calc: {
      name: "mod_calc",
      init: function(container) {
        container.innerHTML = `
          <div class="sim-grid">
            <!-- AM Parameters -->
            <div class="glass-panel">
              <h3 class="panel-title"><i class="fas fa-wave-square"></i> AM Modulation Index (Envelope)</h3>
              
              <div class="control-group">
                <label for="mod-vmax">Maximum Peak-to-Peak Voltage (V<sub>max</sub>)</label>
                <div class="input-with-unit">
                  <input type="range" id="mod-vmax" min="1" max="15" step="0.2" value="10" class="custom-slider">
                  <span class="value-display" id="mod-vmax-val">10.0 V</span>
                </div>
              </div>

              <div class="control-group">
                <label for="mod-vmin">Minimum Peak-to-Peak Voltage (V<sub>min</sub>)</label>
                <div class="input-with-unit">
                  <input type="range" id="mod-vmin" min="0" max="10" step="0.2" value="4" class="custom-slider">
                  <span class="value-display" id="mod-vmin-val">4.0 V</span>
                </div>
              </div>

              <div class="calc-results" style="margin-top: 1rem; border-top: 1px solid rgba(255,255,255,0.06); padding-top: 0.8rem;">
                <div class="calc-item">
                  <span class="calc-label">Message Amp (A<sub>m</sub>):</span>
                  <span class="calc-value" id="mod-am-calc">3.00 V</span>
                </div>
                <div class="calc-item">
                  <span class="calc-label">Carrier Amp (A<sub>c</sub>):</span>
                  <span class="calc-value" id="mod-ac-calc">7.00 V</span>
                </div>
                <div class="calc-item">
                  <span class="calc-label">Modulation Index (&mu;):</span>
                  <span class="calc-value highlight font-bold text-emerald-400" id="mod-mu-calc">0.43</span>
                </div>
                <div class="calc-item">
                  <span class="calc-label">Regime:</span>
                  <span class="calc-value" id="mod-am-status" style="font-weight:bold;">Under Modulation</span>
                </div>
              </div>

              <div id="mod-am-katex" class="eq-display text-sm mt-3" style="background: rgba(0,0,0,0.15); padding: 0.5rem; border-radius: 4px;"></div>
            </div>

            <!-- FM Parameters -->
            <div class="glass-panel">
              <h3 class="panel-title"><i class="fas fa-broadcast-tower"></i> FM Modulation Index (&beta;)</h3>
              
              <div class="control-group">
                <label for="mod-df">Frequency Deviation (&Delta;f)</label>
                <div class="input-with-unit">
                  <input type="range" id="mod-df" min="1" max="100" step="1" value="20" class="custom-slider">
                  <span class="value-display" id="mod-df-val">20 kHz</span>
                </div>
              </div>

              <div class="control-group">
                <label for="mod-fm">Modulating Frequency (f<sub>m</sub>)</label>
                <div class="input-with-unit">
                  <input type="range" id="mod-fm" min="1" max="25" step="1" value="5" class="custom-slider">
                  <span class="value-display" id="mod-fm-val">5 kHz</span>
                </div>
              </div>

              <div class="calc-results" style="margin-top: 1rem; border-top: 1px solid rgba(255,255,255,0.06); padding-top: 0.8rem;">
                <div class="calc-item">
                  <span class="calc-label">Modulation Index (&beta;):</span>
                  <span class="calc-value highlight font-bold text-purple-400" id="mod-beta-calc">4.00</span>
                </div>
                <div class="calc-item">
                  <span class="calc-label">Regime:</span>
                  <span class="calc-value" id="mod-fm-status" style="font-weight:bold;">Wideband FM (WBFM)</span>
                </div>
              </div>

              <div id="mod-fm-katex" class="eq-display text-sm mt-3" style="background: rgba(0,0,0,0.15); padding: 0.5rem; border-radius: 4px;"></div>
            </div>

            <!-- Visual Graph/Mockup representing modulation depth -->
            <div class="glass-panel col-span-2 flex-column" style="grid-column: 1 / -1;">
              <h3 class="panel-title"><i class="fas fa-tv"></i> AM Envelope Waveform Preview</h3>
              <div class="canvas-container" style="flex: 1; height: 180px; position: relative;">
                <canvas id="mod-preview-canvas" style="width: 100%; height: 100%; min-height: 180px;"></canvas>
              </div>
              <div class="action-buttons" style="margin-top: 1rem; display: flex; gap: 0.8rem; align-self: flex-end;">
                <button id="mod-run-btn" class="btn btn-secondary"><i class="fas fa-pause"></i> Freeze</button>
                <button id="mod-record-btn" class="btn btn-primary"><i class="fas fa-save"></i> Record in Observations</button>
              </div>
            </div>
          </div>
        `;

        this.setupListeners();
        this.startCanvasDraw();
        this.updateSimulation();
      },

      setupListeners: function() {
        const inputs = ['mod-vmax', 'mod-vmin', 'mod-df', 'mod-fm'];
        inputs.forEach(id => {
          const el = document.getElementById(id);
          if (el) {
            el.addEventListener('input', () => {
              this.updateLabels();
              this.updateSimulation();
            });
          }
        });

        // Link slider values to prevent illegal states: Vmax must be >= Vmin
        const vmaxSlider = document.getElementById('mod-vmax');
        const vminSlider = document.getElementById('mod-vmin');

        if (vmaxSlider && vminSlider) {
          vmaxSlider.addEventListener('input', () => {
            const vmax = parseFloat(vmaxSlider.value);
            const vmin = parseFloat(vminSlider.value);
            if (vmin > vmax) {
              vminSlider.value = vmax;
              document.getElementById('mod-vmin-val').innerText = vmax.toFixed(1) + ' V';
            }
          });
          vminSlider.addEventListener('input', () => {
            const vmax = parseFloat(vmaxSlider.value);
            const vmin = parseFloat(vminSlider.value);
            if (vmin > vmax) {
              vmaxSlider.value = vmin;
              document.getElementById('mod-vmax-val').innerText = vmin.toFixed(1) + ' V';
            }
          });
        }

        const runBtn = document.getElementById('mod-run-btn');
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

        const recBtn = document.getElementById('mod-record-btn');
        if (recBtn) {
          recBtn.addEventListener('click', () => this.recordObservation());
        }
      },

      updateLabels: function() {
        document.getElementById('mod-vmax-val').innerText = parseFloat(document.getElementById('mod-vmax').value).toFixed(1) + ' V';
        document.getElementById('mod-vmin-val').innerText = parseFloat(document.getElementById('mod-vmin').value).toFixed(1) + ' V';
        document.getElementById('mod-df-val').innerText = document.getElementById('mod-df').value + ' kHz';
        document.getElementById('mod-fm-val').innerText = document.getElementById('mod-fm').value + ' kHz';
      },

      updateSimulation: function() {
        const vmax = parseFloat(document.getElementById('mod-vmax').value);
        const vmin = parseFloat(document.getElementById('mod-vmin').value);
        const df = parseFloat(document.getElementById('mod-df').value);
        const fm = parseFloat(document.getElementById('mod-fm').value);

        // AM Calculations (vmax and vmin are peak-to-peak voltages of the envelope)
        const ac = (vmax + vmin) / 4; // Carrier Amplitude (Peak)
        const am = (vmax - vmin) / 4; // Message Amplitude (Peak)
        
        let mu = 0;
        if ((vmax + vmin) > 0) {
          mu = (vmax - vmin) / (vmax + vmin);
        }

        let amStatus = "Under Modulation";
        let statusClass = "text-emerald-400";
        if (mu > 1) {
          amStatus = "Over Modulation";
          statusClass = "text-rose-500";
        } else if (mu === 1) {
          amStatus = "Critical Modulation (100%)";
          statusClass = "text-amber-400";
        } else if (mu === 0) {
          amStatus = "No Modulation (Carrier Only)";
          statusClass = "text-slate-400";
        }

        document.getElementById('mod-am-calc').innerText = am.toFixed(2) + ' V';
        document.getElementById('mod-ac-calc').innerText = ac.toFixed(2) + ' V';
        
        const muEl = document.getElementById('mod-mu-calc');
        muEl.innerText = mu.toFixed(3);
        muEl.className = "calc-value highlight font-bold " + statusClass;
        
        const statusEl = document.getElementById('mod-am-status');
        statusEl.innerText = amStatus;
        statusEl.className = "calc-value " + statusClass;

        // FM Calculations
        const beta = df / fm;
        let fmStatus = "Wideband FM (WBFM)";
        if (beta <= 0.5) fmStatus = "Narrowband FM (NBFM)";

        document.getElementById('mod-beta-calc').innerText = beta.toFixed(3);
        document.getElementById('mod-fm-status').innerText = fmStatus;
        document.getElementById('mod-fm-status').className = "calc-value " + (beta <= 0.5 ? "text-info" : "text-purple-400");

        // KaTeX Math rendering
        if (window.katex) {
          const amK = document.getElementById('mod-am-katex');
          const fmK = document.getElementById('mod-fm-katex');
          
          if (amK) {
            window.katex.render(`\\mu = \\frac{V_{max} - V_{min}}{V_{max} + V_{min}} = \\frac{${vmax.toFixed(1)} - ${vmin.toFixed(1)}}{${vmax.toFixed(1)} + ${vmin.toFixed(1)}} = ${mu.toFixed(2)}`, amK);
          }
          if (fmK) {
            window.katex.render(`\\beta = \\frac{\\Delta f}{f_m} = \\frac{${df}}{${fm}} = ${beta.toFixed(2)}`, fmK);
          }
        }
      },

      startCanvasDraw: function() {
        const canvas = document.getElementById('mod-preview-canvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let width = canvas.offsetWidth;
        let height = canvas.offsetHeight;
        canvas.width = width;
        canvas.height = height;

        // Clean redraw loop
        if (canvasAnimationId) cancelAnimationFrame(canvasAnimationId);
        
        let tOffset = 0;

        const draw = () => {
          if (!document.getElementById('mod-preview-canvas')) return; // Exit if switched tab
          
          // Re-get bounds in case window resized
          width = canvas.width = canvas.offsetWidth;
          height = canvas.height = canvas.offsetHeight;

          ctx.clearRect(0, 0, width, height);

          // Get current values
          const vmax = parseFloat(document.getElementById('mod-vmax').value);
          const vmin = parseFloat(document.getElementById('mod-vmin').value);
          
          const isDark = document.body.classList.contains('dark-theme');
          const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
          const axisColor = isDark ? '#475569' : '#94A3B8';
          const envelopeColor = '#EF4444'; // Red
          const carrierColor = isDark ? '#10B981' : '#059669'; // Green

          // Draw grid
          ctx.strokeStyle = gridColor;
          ctx.lineWidth = 1;
          for (let x = 0; x < width; x += 40) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
          }
          for (let y = 0; y < height; y += 30) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
          }

          // Center axis
          const cy = height / 2;
          ctx.strokeStyle = axisColor;
          ctx.beginPath();
          ctx.moveTo(0, cy);
          ctx.lineTo(width, cy);
          ctx.stroke();

          // Calculate scaling
          // We map maximum peak amplitude (vmax / 2) to 75% of half height
          const maxDesiredAmp = 7.5; // vmax max value is 15V, so vmax/2 max value is 7.5V
          const scaleY = (cy * 0.75) / maxDesiredAmp;

          const points = [];
          const upperEnv = [];
          const lowerEnv = [];

          // Generate waveform points
          // To make carrier move smoothly:
          if (isRunning) {
            tOffset += 0.05;
          }

          const fm = 2; // Fixed frequency for preview (shows 2 cycles)
          const fc = 50; // Fixed carrier frequency
          const ac = (vmax + vmin) / 4; // Peak carrier amplitude
          const am = (vmax - vmin) / 4; // Peak modulating amplitude

          const env_phase = tOffset * 0.05;

          for (let x = 0; x < width; x++) {
            const t = x / width; // Time representation across screen
            // Message envelope: Am cos(2pi fm t - env_phase)
            const m_t = am * Math.cos(2 * Math.PI * fm * t - env_phase);
            
            // Standard AM: (Ac + m_t)*cos(2pi fc t + tOffset)
            const env_val = ac + m_t;
            const carrier_val = env_val * Math.cos(2 * Math.PI * fc * t + tOffset);

            points.push({ x: x, y: cy + carrier_val * scaleY });
            upperEnv.push({ x: x, y: cy - env_val * scaleY });
            lowerEnv.push({ x: x, y: cy + env_val * scaleY });
          }

          // Draw carrier wave
          ctx.strokeStyle = carrierColor;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(points[0].x, points[0].y);
          for (let i = 1; i < points.length; i++) {
            ctx.lineTo(points[i].x, points[i].y);
          }
          ctx.stroke();

          // Draw upper envelope dashed
          ctx.strokeStyle = envelopeColor;
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          
          ctx.beginPath();
          ctx.moveTo(upperEnv[0].x, upperEnv[0].y);
          for (let i = 1; i < upperEnv.length; i++) {
            ctx.lineTo(upperEnv[i].x, upperEnv[i].y);
          }
          ctx.stroke();

          // Draw lower envelope dashed
          ctx.beginPath();
          ctx.moveTo(lowerEnv[0].x, lowerEnv[0].y);
          for (let i = 1; i < lowerEnv.length; i++) {
            ctx.lineTo(lowerEnv[i].x, lowerEnv[i].y);
          }
          ctx.stroke();
          ctx.setLineDash([]); // Reset dash

          // Draw Vmax and Vmin measurement lines
          ctx.fillStyle = isDark ? '#F1F5F9' : '#0F172A';
          ctx.font = '10px Inter';
          ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)';
          ctx.lineWidth = 1;
          
          // Calculate dynamic positions for peak and trough
          const shift = (env_phase * width) / (4 * Math.PI);
          const xVmax = ((width / 2 + shift) % width + width) % width;
          const xVmin = ((3 * width / 4 + shift) % width + width) % width;
          
          // Draw Vmax indicator at peak
          const yVmaxUpper = cy - (vmax / 2) * scaleY;
          const yVmaxLower = cy + (vmax / 2) * scaleY;
          
          ctx.beginPath();
          ctx.moveTo(xVmax, yVmaxUpper);
          ctx.lineTo(xVmax, yVmaxLower);
          ctx.moveTo(xVmax - 5, yVmaxUpper);
          ctx.lineTo(xVmax + 5, yVmaxUpper);
          ctx.moveTo(xVmax - 5, yVmaxLower);
          ctx.lineTo(xVmax + 5, yVmaxLower);
          ctx.stroke();
          ctx.textAlign = xVmax > width - 100 ? 'right' : 'left';
          ctx.fillText(`Vmax = ${vmax.toFixed(1)}V (p-p)`, xVmax > width - 100 ? xVmax - 8 : xVmax + 8, cy - 8);

          // Draw Vmin indicator at trough
          const yVminUpper = cy - (vmin / 2) * scaleY;
          const yVminLower = cy + (vmin / 2) * scaleY;

          ctx.beginPath();
          ctx.moveTo(xVmin, yVminUpper);
          ctx.lineTo(xVmin, yVminLower);
          ctx.moveTo(xVmin - 5, yVminUpper);
          ctx.lineTo(xVmin + 5, yVminUpper);
          ctx.moveTo(xVmin - 5, yVminLower);
          ctx.lineTo(xVmin + 5, yVminLower);
          ctx.stroke();
          ctx.textAlign = xVmin > width - 100 ? 'right' : 'left';
          ctx.fillText(`Vmin = ${vmin.toFixed(1)}V (p-p)`, xVmin > width - 100 ? xVmin - 8 : xVmin + 8, cy - 8);

          canvasAnimationId = requestAnimationFrame(draw);
        };

        draw();
      },

      recordObservation: function() {
        if (!window.ExperimentMode) {
          alert("Experiment Mode is not loaded.");
          return;
        }

        const vmax = parseFloat(document.getElementById('mod-vmax').value);
        const vmin = parseFloat(document.getElementById('mod-vmin').value);
        const df = parseFloat(document.getElementById('mod-df').value);
        const fm = parseFloat(document.getElementById('mod-fm').value);

        const ac = (vmax + vmin) / 2;
        const am = (vmax - vmin) / 2;
        const mu = (vmax + vmin) > 0 ? (vmax - vmin) / (vmax + vmin) : 0;
        const beta = df / fm;

        const params = {
          "AM Vmax": vmax.toFixed(1) + ' V',
          "AM Vmin": vmin.toFixed(1) + ' V',
          "AM Carrier Amp (Ac)": ac.toFixed(2) + ' V',
          "AM Msg Amp (Am)": am.toFixed(2) + ' V',
          "AM Mod Index (μ)": mu.toFixed(3),
          "FM Deviation (Δf)": df + ' kHz',
          "FM Msg Freq (fm)": fm + ' kHz',
          "FM Mod Index (β)": beta.toFixed(3)
        };

        window.ExperimentMode.addObservation("mod_calc", params);
      },

      destroy: function() {
        if (canvasAnimationId) {
          cancelAnimationFrame(canvasAnimationId);
          canvasAnimationId = null;
        }
        isRunning = true;
      }
    }
  };

  // Register in Simulators
  if (!window.Simulators) window.Simulators = {};
  window.Simulators.bw_calc = Calculators.bw_calc;
  window.Simulators.mod_calc = Calculators.mod_calc;
})();
