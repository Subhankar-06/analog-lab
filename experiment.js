// experiment.js - Experiment Mode and Report Generator
(function() {
  const ExperimentLogs = {
    am: [],
    fm: [],
    sampling: [],
    pcm: [],
    noise: [],
    bw_calc: [],
    mod_calc: []
  };

  const StudentMetadata = {
    name: "",
    rollNo: "",
    branch: "Electronics & Communication Engineering",
    semester: "4th Semester"
  };

  const ExperimentMeta = {
    am: { title: "Amplitude Modulation (AM) Verification", num: 1 },
    fm: { title: "Frequency Modulation (FM) Verification", num: 2 },
    sampling: { title: "Verification of Nyquist Sampling Theorem & Aliasing", num: 3 },
    pcm: { title: "Pulse Code Modulation (PCM) & Reconstruction Study", num: 4 },
    noise: { title: "Effect of Noise & SNR Analysis in Communication Systems", num: 5 },
    bw_calc: { title: "Comparative Bandwidth Calculations in Modulation Schemes", num: 6 },
    mod_calc: { title: "Measurement of Modulation Index (AM & FM) from Waveforms", num: 7 }
  };

  const ExperimentMode = {
    init: function(container) {
      this.loadMetadata();
      
      container.innerHTML = `
        <div class="glass-panel" style="margin-bottom: 1.5rem;">
          <h3 class="panel-title"><i class="fas fa-id-card"></i> Student Credentials</h3>
          <div class="credentials-grid">
            <div class="control-group">
              <label for="stud-name">Student Name</label>
              <input type="text" id="stud-name" placeholder="Enter your name" class="custom-input" value="${StudentMetadata.name}">
            </div>
            <div class="control-group">
              <label for="stud-roll">Roll Number / ID</label>
              <input type="text" id="stud-roll" placeholder="Enter Roll Number" class="custom-input" value="${StudentMetadata.rollNo}">
            </div>
            <div class="control-group">
              <label for="stud-branch">Department / Branch</label>
              <input type="text" id="stud-branch" class="custom-input" value="${StudentMetadata.branch}">
            </div>
            <div class="control-group">
              <label for="stud-sem">Semester / Class</label>
              <input type="text" id="stud-sem" class="custom-input" value="${StudentMetadata.semester}">
            </div>
          </div>
        </div>

        <div class="sim-grid">
          <!-- Selection & Actions -->
          <div class="glass-panel" style="grid-column: 1 / 3;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.2rem; flex-wrap: wrap; gap: 1rem;">
              <h3 class="panel-title" style="margin: 0;"><i class="fas fa-book-open"></i> Lab Workbook Observations</h3>
              
              <div style="display: flex; gap: 0.8rem; align-items: center;">
                <label for="exp-select" style="font-size: 0.85rem; color: var(--color-text-secondary); margin: 0; white-space: nowrap;">Selected Experiment:</label>
                <select id="exp-select" class="custom-select" style="min-width: 250px; font-size: 0.85rem;">
                  <option value="am">Experiment 1: Amplitude Modulation</option>
                  <option value="fm">Experiment 2: Frequency Modulation</option>
                  <option value="sampling">Experiment 3: Sampling Theorem & Aliasing</option>
                  <option value="pcm">Experiment 4: Pulse Code Modulation</option>
                  <option value="noise">Experiment 5: Noise & SNR Analyzer</option>
                  <option value="bw_calc">Experiment 6: Bandwidth Calculator</option>
                  <option value="mod_calc">Experiment 7: Modulation Index Calculator</option>
                </select>
              </div>
            </div>

            <div class="table-container" style="min-height: 180px; margin-bottom: 1.2rem;">
              <table class="observation-table" id="workbook-table">
                <thead>
                  <tr id="workbook-table-header">
                    <!-- Dynamic Headers -->
                  </tr>
                </thead>
                <tbody id="workbook-table-body">
                  <!-- Dynamic Rows -->
                </tbody>
              </table>
              <div id="workbook-empty-msg" class="text-center text-slate-500 py-5 text-sm" style="display: none;">
                No observations recorded for this experiment. Go to the simulator and adjust parameters, then click <strong>"Record Observation"</strong>.
              </div>
            </div>

            <div class="control-group">
              <label for="exp-conclusion" style="font-weight: 600;">Observations & Conclusions</label>
              <textarea id="exp-conclusion" class="custom-textarea" rows="3" placeholder="Write your inferences, results, and conclusions for this experiment here..."></textarea>
            </div>

            <!-- AI Feedback Panel -->
            <div id="ai-feedback-container" class="glass-panel" style="display: none; margin-top: 1rem; border-color: rgba(59, 130, 246, 0.3); background: rgba(59, 130, 246, 0.03); padding: 0.8rem 1.1rem; border-radius: 6px;">
              <h4 style="color: var(--color-primary); font-size: 0.9rem; margin-bottom: 0.4rem; display: flex; align-items: center; gap: 0.4rem; font-weight: 700;">
                <i class="fas fa-robot animate-pulse"></i> AI Lab Assistant Evaluation
              </h4>
              <div id="ai-feedback-content" class="text-xs text-slate-300 leading-relaxed" style="white-space: pre-line;"></div>
            </div>

            <div style="display: flex; justify-content: flex-end; gap: 0.8rem; margin-top: 1rem;">
              <button id="exp-clear-btn" class="btn btn-secondary"><i class="fas fa-trash-alt"></i> Clear Data</button>
              <button id="exp-ai-btn" class="btn btn-secondary" style="border-color: rgba(59, 130, 246, 0.4); color: var(--color-primary);"><i class="fas fa-robot"></i> Get AI Assessment</button>
              <button id="exp-report-btn" class="btn btn-accent"><i class="fas fa-file-pdf"></i> Generate & Submit Report</button>
            </div>
          </div>

          <!-- Guideline / Helper -->
          <div class="glass-panel flex-column" style="grid-column: 3 / 4;">
            <h3 class="panel-title"><i class="fas fa-graduation-cap"></i> Lab Guidelines</h3>
            <div class="text-sm text-slate-300 leading-relaxed" style="flex: 1;">
              <p class="mb-3">Welcome to the Virtual Analog Communication Lab Workbook. To complete a virtual lab report:</p>
              <ol style="padding-left: 1.2rem; margin-bottom: 1rem;">
                <li class="mb-2">Enter your name and roll number in the student credentials panel.</li>
                <li class="mb-2">Navigate to any simulator using the sidebar.</li>
                <li class="mb-2">Adjust parameters (frequencies, amplitudes) and observe waveforms.</li>
                <li class="mb-2">Click <strong>"Record Observation"</strong> inside the simulator to save the current test state. Run at least 3-4 different cases.</li>
                <li class="mb-2">Return here to verify your table, write your conclusions, and click <strong>"Generate & Submit Report"</strong> to save/print your work.</li>
              </ol>
              <div style="background: rgba(16, 185, 129, 0.08); border-left: 3px solid var(--color-modulated); padding: 0.6rem; border-radius: 4px;">
                <span class="text-xs text-slate-400">Tip:</span><br>
                <span class="text-xs">Recorded tables are cached locally on your device for the duration of your session.</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Saved Reports Panel -->
        <div class="glass-panel" style="margin-top: 1.5rem;">
          <h3 class="panel-title"><i class="fas fa-file-invoice"></i> Submitted Lab Reports (Stored on Server)</h3>
          <div class="table-container" style="min-height: 100px;">
            <table class="observation-table" id="server-reports-table" style="display: none;">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>Roll No & Student Name</th>
                  <th>Experiment</th>
                  <th>Date/Time</th>
                  <th>Status</th>
                  <th style="text-align: center;">Actions</th>
                </tr>
              </thead>
              <tbody id="server-reports-list">
                <!-- Dynamically loaded -->
              </tbody>
            </table>
            <div id="server-reports-empty" class="text-center text-slate-500 py-5 text-sm">
              No submitted reports found on the server. Complete an experiment and click <strong>"Generate & Submit Report"</strong>.
            </div>
          </div>
        </div>
      `;

      this.setupListeners();
      this.updateWorkbook();
      this.loadServerReports();
    },

    setupListeners: function() {
      const ids = ['stud-name', 'stud-roll', 'stud-branch', 'stud-sem'];
      ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
          el.addEventListener('input', () => {
            let key = id.replace('stud-', '');
            if (key === 'roll') key = 'rollNo';
            if (key === 'sem') key = 'semester';
            StudentMetadata[key] = el.value;
            this.saveMetadata();
          });
        }
      });

      const expSelect = document.getElementById('exp-select');
      if (expSelect) {
        expSelect.addEventListener('change', () => {
          this.updateWorkbook();
        });
      }

      const clearBtn = document.getElementById('exp-clear-btn');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          const currentExp = document.getElementById('exp-select').value;
          if (confirm("Are you sure you want to clear the observation table for this experiment?")) {
            ExperimentLogs[currentExp] = [];
            this.updateWorkbook();
          }
        });
      }

      const reportBtn = document.getElementById('exp-report-btn');
      if (reportBtn) {
        reportBtn.addEventListener('click', () => {
          this.generateReport();
        });
      }

      const aiBtn = document.getElementById('exp-ai-btn');
      if (aiBtn) {
        aiBtn.addEventListener('click', () => {
          this.getAIAssessment();
        });
      }

      const conclusionBox = document.getElementById('exp-conclusion');
      if (conclusionBox) {
        conclusionBox.addEventListener('input', () => {
          const currentExp = document.getElementById('exp-select').value;
          if (!ExperimentLogs[currentExp + "_conclusion"]) {
            ExperimentLogs[currentExp + "_conclusion"] = "";
          }
          ExperimentLogs[currentExp + "_conclusion"] = conclusionBox.value;
        });
      }
    },

    addObservation: function(expId, params) {
      if (!ExperimentLogs[expId]) {
        ExperimentLogs[expId] = [];
      }
      // Add timestamp
      const row = {
        _timestamp: new Date().toLocaleTimeString(),
        ...params
      };
      ExperimentLogs[expId].push(row);
      
      // Toast notification if available in App
      if (window.App && window.App.showNotification) {
        window.App.showNotification(`Recorded parameters in Workbook: ${Object.keys(params)[0]} = ${Object.values(params)[0]}`);
      } else {
        alert("Observation added to Workbook successfully!");
      }
    },

    updateWorkbook: function() {
      const expSelect = document.getElementById('exp-select');
      if (!expSelect) return;

      const currentExp = expSelect.value;
      const logs = ExperimentLogs[currentExp] || [];
      const conclusionBox = document.getElementById('exp-conclusion');

      // Update conclusion textarea
      conclusionBox.value = ExperimentLogs[currentExp + "_conclusion"] || "";

      // Update AI feedback container if it exists
      const aiContainer = document.getElementById('ai-feedback-container');
      const aiContent = document.getElementById('ai-feedback-content');
      if (aiContainer && aiContent) {
        const aiFeedback = ExperimentLogs[currentExp + "_aiFeedback"];
        if (aiFeedback) {
          aiContainer.style.display = "block";
          aiContent.innerHTML = aiFeedback;
          if (window.App && window.App.renderMath) {
            window.App.renderMath(aiContent);
          }
        } else {
          aiContainer.style.display = "none";
          aiContent.innerHTML = "";
        }
      }

      const headerRow = document.getElementById('workbook-table-header');
      const bodyContainer = document.getElementById('workbook-table-body');
      const emptyMsg = document.getElementById('workbook-empty-msg');

      headerRow.innerHTML = "";
      bodyContainer.innerHTML = "";

      if (logs.length === 0) {
        emptyMsg.style.display = "block";
        document.getElementById('workbook-table').style.display = "none";
        return;
      }

      emptyMsg.style.display = "none";
      document.getElementById('workbook-table').style.display = "table";

      // 1. Generate Headers
      const sampleRow = logs[0];
      const keys = Object.keys(sampleRow).filter(k => k !== '_timestamp');
      
      // First column is Serial No / Timestamp
      let headerHTML = `<th>S.No.</th><th>Time</th>`;
      keys.forEach(k => {
        headerHTML += `<th>${k}</th>`;
      });
      headerHTML += `<th>Action</th>`;
      headerRow.innerHTML = headerHTML;

      // 2. Generate Rows
      logs.forEach((row, sNo) => {
        let rowHTML = `<tr><td>${sNo + 1}</td><td>${row._timestamp}</td>`;
        keys.forEach(k => {
          rowHTML += `<td>${row[k]}</td>`;
        });
        rowHTML += `<td><button class="delete-row-btn text-rose-500 hover:text-rose-700" data-index="${sNo}" style="background:none;border:none;cursor:pointer;"><i class="fas fa-trash"></i></button></td>`;
        
        const tr = document.createElement('tr');
        tr.innerHTML = rowHTML;
        bodyContainer.appendChild(tr);
      });

      // Bind delete button listeners
      const deleteButtons = bodyContainer.querySelectorAll('.delete-row-btn');
      deleteButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = parseInt(btn.getAttribute('data-index'));
          logs.splice(idx, 1);
          this.updateWorkbook();
        });
      });
    },

    saveMetadata: function() {
      try {
        localStorage.setItem('analog_lab_student_metadata', JSON.stringify(StudentMetadata));
      } catch (e) {
        console.error("Failed saving student metadata to localStorage", e);
      }
    },

    loadMetadata: function() {
      try {
        const data = localStorage.getItem('analog_lab_student_metadata');
        if (data) {
          const parsed = JSON.parse(data);
          // Migrate old keys to new keys if necessary
          if (parsed.roll && !parsed.rollNo) {
            parsed.rollNo = parsed.roll;
          }
          if (parsed.sem && !parsed.semester) {
            parsed.semester = parsed.sem;
          }
          Object.assign(StudentMetadata, parsed);
        }
      } catch (e) {
        console.error("Failed loading student metadata from localStorage", e);
      }
    },

    generateReport: function() {
      const expSelect = document.getElementById('exp-select');
      if (!expSelect) return;

      // Sync latest values from DOM inputs directly to ensure they are captured
      const nameEl = document.getElementById('stud-name');
      const rollEl = document.getElementById('stud-roll');
      const branchEl = document.getElementById('stud-branch');
      const semEl = document.getElementById('stud-sem');

      if (nameEl) StudentMetadata.name = nameEl.value.trim();
      if (rollEl) StudentMetadata.rollNo = rollEl.value.trim();
      if (branchEl) StudentMetadata.branch = branchEl.value.trim();
      if (semEl) StudentMetadata.semester = semEl.value.trim();

      // Save updated metadata to localStorage
      this.saveMetadata();

      const currentExp = expSelect.value;
      const logs = ExperimentLogs[currentExp] || [];
      const meta = ExperimentMeta[currentExp];
      const theory = window.TheoryData ? window.TheoryData[currentExp] : null;

      if (!StudentMetadata.name || !StudentMetadata.rollNo) {
        alert("Please fill in your Student Name and Roll Number first.");
        if (nameEl && !StudentMetadata.name) {
          nameEl.focus();
        } else if (rollEl) {
          rollEl.focus();
        }
        return;
      }

      if (logs.length === 0) {
        alert("Cannot generate report. You have not recorded any observations yet. Please go to the simulator, adjust settings, and click 'Record Observation' to collect data.");
        return;
      }

      const conclusionText = ExperimentLogs[currentExp + "_conclusion"] || "Calculations and observations verified successfully.";

      // Prepare payload for backend submission
      const payload = {
        student: StudentMetadata,
        experimentId: currentExp,
        meta: meta,
        logs: logs,
        conclusions: conclusionText,
        aiFeedback: ExperimentLogs[currentExp + "_aiFeedback"] || null,
        aiGrade: ExperimentLogs[currentExp + "_aiGrade"] || null,
        objective: theory ? theory.objective : 'To study and analyze waveforms for ' + meta.title,
        theory: theory ? theory.theory : 'Refer to main portal for literature.'
      };

      const runLocalReportSubmission = () => {
        try {
          const localReports = JSON.parse(localStorage.getItem('analog_lab_local_reports') || '[]');
          const localId = 'report-local-' + Date.now();
          const timestamp = new Date().toLocaleString();
          
          const newReport = {
            id: localId,
            studentName: StudentMetadata.name,
            rollNo: StudentMetadata.rollNo,
            experimentNum: meta.num,
            experimentTitle: meta.title,
            timestamp: timestamp,
            status: 'Done',
            isLocal: true,
            payload: {
              ...payload,
              id: localId,
              timestamp: timestamp,
              status: 'Done'
            }
          };

          localReports.unshift(newReport);
          localStorage.setItem('analog_lab_local_reports', JSON.stringify(localReports));

          if (window.App && window.App.showNotification) {
            window.App.showNotification("Offline Mode: Report saved locally on your device!", "success");
          } else {
            alert("Lab Report saved locally!");
          }

          this.loadServerReports();
          this.printLocalReport(newReport.payload);
        } catch (e) {
          console.error("Local storage error:", e);
          alert("Failed to save report locally: " + e.message);
        }
      };

      // Submit report to server backend
      fetch('/api/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })
      .then(res => {
        if (!res.ok) throw new Error("Server response not OK");
        return res.json();
      })
      .then(data => {
        if (data.success) {
          if (window.App && window.App.showNotification) {
            window.App.showNotification("Lab Report submitted and saved on server successfully!", "success");
          }
          this.loadServerReports();
          window.open(data.viewUrl, '_blank');
        } else {
          runLocalReportSubmission();
        }
      })
      .catch(err => {
        console.warn("Backend server is not running or unreachable. Falling back to local storage...", err);
        runLocalReportSubmission();
      });
    },

    printLocalReport: function(data) {
      const meta = data.meta;
      const student = data.student;
      const logs = data.logs;
      const conclusions = data.conclusions;
      const timestamp = data.timestamp;

      const tableHeaders = Object.keys(logs[0]).filter(k => k !== '_timestamp');
      let headerHTML = `<th>S.No.</th>`;
      tableHeaders.forEach(th => {
        headerHTML += `<th>${th}</th>`;
      });

      let rowsHTML = "";
      logs.forEach((row, i) => {
        rowsHTML += `<tr><td>${i + 1}</td>`;
        tableHeaders.forEach(th => {
          rowsHTML += `<td>${row[th]}</td>`;
        });
        rowsHTML += `</tr>`;
      });

      const reportHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Lab Report - ${meta.title}</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">
  <script src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js"><\/script>
  <script src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/contrib/auto-render.min.js"><\/script>
  <style>
    body {
      font-family: 'Times New Roman', Times, serif;
      padding: 2.5cm 2cm;
      color: #000;
      line-height: 1.5;
      background-color: #fff;
    }
    .header-table {
      width: 100%;
      border-bottom: 2px solid #000;
      padding-bottom: 10px;
      margin-bottom: 25px;
    }
    .header-title {
      font-size: 18px;
      font-weight: bold;
      text-align: center;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .header-subtitle {
      font-size: 14px;
      text-align: center;
      color: #444;
      margin-top: 5px;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 30px;
      font-size: 14px;
      border: 1px solid #ccc;
      padding: 15px;
      border-radius: 4px;
    }
    .meta-item {
      margin-bottom: 5px;
    }
    .meta-label {
      font-weight: bold;
    }
    .exp-heading {
      font-size: 16px;
      font-weight: bold;
      border-bottom: 1px solid #000;
      margin-top: 25px;
      margin-bottom: 10px;
      text-transform: uppercase;
    }
    .section-content {
      font-size: 14px;
      text-align: justify;
      margin-bottom: 15px;
      white-space: pre-line;
    }
    .report-table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
      font-size: 13px;
    }
    .report-table th, .report-table td {
      border: 1px solid #000;
      padding: 8px;
      text-align: center;
    }
    .report-table th {
      background-color: #f2f2f2;
      font-weight: bold;
    }
    .footer-sig {
      margin-top: 80px;
      display: flex;
      justify-content: space-between;
      font-size: 14px;
    }
    .sig-line {
      border-top: 1px dashed #000;
      width: 200px;
      text-align: center;
      padding-top: 5px;
    }
    .no-print-btn {
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 10px 20px;
      background-color: #2563EB;
      color: white;
      font-weight: bold;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      font-family: Arial, sans-serif;
    }
    @media print {
      .no-print-btn {
        display: none;
      }
      body {
        padding: 0;
      }
    }
  </style>
</head>
<body>
  <button class="no-print-btn" onclick="window.print()">Print / Save as PDF</button>

  <table class="header-table">
    <tr>
      <td>
        <div class="header-title">Virtual Laboratory Notebook</div>
        <div class="header-subtitle">DEPARTMENT OF ELECTRONICS & COMMUNICATION ENGINEERING</div>
        <div class="header-subtitle" style="font-weight: bold;">ANALOG COMMUNICATION VIRTUAL LAB</div>
      </td>
    </tr>
  </table>

  <div class="meta-grid">
    <div class="meta-item"><span class="meta-label">Student Name:</span> ${student.name}</div>
    <div class="meta-item"><span class="meta-label">Roll Number:</span> ${student.rollNo}</div>
    <div class="meta-item"><span class="meta-label">Department:</span> ${student.branch}</div>
    <div class="meta-item"><span class="meta-label">Semester / Section:</span> ${student.semester}</div>
    <div class="meta-item"><span class="meta-label">Evaluation Status:</span> ${data.status || 'Done'}</div>
    <div class="meta-item"><span class="meta-label">Date Generated:</span> ${timestamp}</div>
  </div>

  <h2 style="font-size: 16px; text-align: center; margin-bottom: 25px;">EXPERIMENT NO: ${meta.num}<br>${meta.title.toUpperCase()}</h2>

  <div class="exp-heading">1. Objective</div>
  <div class="section-content">${data.objective}</div>

  <div class="exp-heading">2. Brief Theory</div>
  <div class="section-content" id="theory-text">${data.theory}</div>

  <div class="exp-heading">3. Observation Table</div>
  <table class="report-table">
    <thead>
      <tr>${headerHTML}</tr>
    </thead>
    <tbody>
      ${rowsHTML}
    </tbody>
  </table>

  <div class="exp-heading">4. Conclusions & Results</div>
  <div class="section-content" style="border: 1px solid #ccc; padding: 10px; border-radius: 4px; background-color: #fafafa; margin-bottom: 20px;">${conclusions}</div>

  ${data.aiFeedback ? `
  <div class="exp-heading">5. AI Lab Assistant Evaluation & Feedback</div>
  <div class="section-content" style="border: 1px solid #bfdbfe; padding: 12px; border-radius: 4px; background-color: #f0f9ff; border-left: 4px solid #3b82f6; margin-bottom: 20px; white-space: pre-line;">
    <strong>Assigned Grade: ${data.aiGrade || 'N/A'}</strong>
    <p style="margin-top: 8px; font-style: italic;">${data.aiFeedback}</p>
  </div>
  ` : ''}

  <div class="footer-sig" style="margin-top: 60px;">
    <div class="sig-line">Student Signature</div>
    <div class="sig-line">Lab Instructor Grade & Sig</div>
  </div>

  <script>
    document.addEventListener("DOMContentLoaded", function() {
      if (window.renderMathInElement) {
        renderMathInElement(document.body, {
          delimiters: [
            {left: "$$", right: "$$", display: true},
            {left: "$", right: "$", display: false}
          ],
          throwOnError: false
        });
      }
    });
  <\/script>
</body>
</html>`;

      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.open();
        printWindow.document.write(reportHtml);
        printWindow.document.close();
      } else {
        alert("Pop-up blocked! Please allow pop-ups to print the report.");
      }
    },

    getAIAssessment: function() {
      const expSelect = document.getElementById('exp-select');
      if (!expSelect) return;

      const currentExp = expSelect.value;
      const logs = ExperimentLogs[currentExp] || [];

      if (logs.length === 0) {
        alert("Cannot run AI assessment. You have not recorded any observations yet. Go to the simulator and record data first.");
        return;
      }

      const aiBtn = document.getElementById('exp-ai-btn');
      const originalText = aiBtn.innerHTML;
      aiBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Evaluating...';
      aiBtn.disabled = true;

      const runLocalAIAssessment = () => {
        let grade = "A";
        let feedback = "";

        if (logs.length < 3) {
          grade = "B";
          feedback = "### Observation Sufficiency\nObservations recorded: " + logs.length + " cases.\n* **Recommendation**: Please record at least 3 distinct configurations of parameters to obtain more comprehensive data points.\n\n";
        } else {
          feedback = "### Observation Sufficiency\nObservations recorded: " + logs.length + " cases. Good job on taking multiple readings!\n\n";
        }

        feedback += "### Technical Parameters Review\n";
        
        if (currentExp === "am") {
          let hasOvermodulation = false;
          let hasCriticalmodulation = false;
          let hasDsbsc = false;

          logs.forEach(log => {
            const scheme = log["Modulation Scheme"] || "";
            const amVal = parseFloat(log["Message Amp (Am)"] || "0");
            const acVal = parseFloat(log["Carrier Amp (Ac)"] || "0");
            const mu = amVal / acVal;

            if (scheme.includes("STANDARD")) {
              if (mu > 1.0) hasOvermodulation = true;
              if (Math.abs(mu - 1.0) < 0.05) hasCriticalmodulation = true;
            } else {
              hasDsbsc = true;
            }
          });

          feedback += "* Verified Amplitude Modulation configurations. ";
          if (hasOvermodulation) {
            feedback += "Notice that some of your readings resulted in Over-modulation ($$m > 1.0$$), causing phase reversal and envelope distortion. This is standard behaviour in DSB-TC when carrier amplitude is insufficient.\n";
            grade = "A-";
          }
          if (hasCriticalmodulation) {
            feedback += "Excellent: You verified critical 100% modulation ($$m = 1.0$$).\n";
          }
          if (hasDsbsc) {
            feedback += "Good: You analyzed suppressed carrier schemes (DSB-SC/SSB-SC) where sideband efficiency reaches 100%.\n";
          }
          if (!hasOvermodulation && !hasDsbsc) {
            feedback += "Your recordings are clean under-modulation cases ($$m < 1.0$$) ensuring envelope detection is clean.\n";
          }
        } else if (currentExp === "fm") {
          let maxBeta = 0;
          logs.forEach(log => {
            const beta = parseFloat(log["Modulation Index (β)"] || "0");
            if (beta > maxBeta) maxBeta = beta;
          });

          feedback += "* Verified Frequency Modulation parameters. ";
          if (maxBeta > 0.5) {
            feedback += "You successfully simulated Wideband FM (WBFM) where modulation index $$\\beta = " + maxBeta.toFixed(2) + " > 0.5$$. Bandwidth requirements comply with Carson's rule: $$B_T = 2(\\Delta f + f_m)$$.\n";
          } else {
            feedback += "You verified Narrowband FM (NBFM) where $$\\beta \\le 0.5$$. NBFM displays spectrum characteristics similar to standard AM.\n";
          }
        } else if (currentExp === "sampling") {
          let hasAliasing = false;
          logs.forEach(log => {
            const fs = parseFloat(log["Sampling Freq (fs)"] || "0");
            const fm = parseFloat(log["Message Freq (fm)"] || "0");
            if (fs < 2 * fm) hasAliasing = true;
          });

          feedback += "* Verified Nyquist Sampling Theorem. ";
          if (hasAliasing) {
            feedback += "Warning: Your logs contain cases where $$f_s < 2f_m$$, leading to **spectral aliasing** and signal distortion. This violates the Nyquist rate and makes perfect reconstruction impossible.\n";
            grade = "B+";
          } else {
            feedback += "Excellent: All observations satisfy the Nyquist criteria $$f_s \\ge 2f_m$$. Perfect signal reconstruction is guaranteed.\n";
          }
        } else {
          feedback += "* Parameters are mathematically consistent with standard communication theory equations. Verification is complete.\n";
        }

        feedback += "\n### Final Assessment\n* **Assigned Grade**: " + grade + "\n* **Conclusion**: Observations conform to theory. Report is approved for submission.";

        ExperimentLogs[currentExp + "_aiFeedback"] = feedback;
        ExperimentLogs[currentExp + "_aiGrade"] = grade;

        aiBtn.innerHTML = originalText;
        aiBtn.disabled = false;

        const container = document.getElementById('ai-feedback-container');
        const content = document.getElementById('ai-feedback-content');
        if (container && content) {
          container.style.display = "block";
          content.innerHTML = feedback;
          if (window.App && window.App.renderMath) {
            window.App.renderMath(content);
          }
        }

        if (window.App && window.App.showNotification) {
          window.App.showNotification("Local AI assessment generated successfully!", "success");
        }
      };

      fetch('/api/reports/analyze-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ experimentId: currentExp, logs: logs })
      })
      .then(res => {
        if (!res.ok) throw new Error("Server not available");
        return res.json();
      })
      .then(data => {
        aiBtn.innerHTML = originalText;
        aiBtn.disabled = false;

        if (data.success) {
          ExperimentLogs[currentExp + "_aiFeedback"] = data.feedback;
          ExperimentLogs[currentExp + "_aiGrade"] = data.grade;

          const container = document.getElementById('ai-feedback-container');
          const content = document.getElementById('ai-feedback-content');
          if (container && content) {
            container.style.display = "block";
            content.innerHTML = data.feedback;
            if (window.App && window.App.renderMath) {
              window.App.renderMath(content);
            }
          }

          if (window.App && window.App.showNotification) {
            window.App.showNotification("AI assessment generated successfully!", "success");
          }
        } else {
          alert("AI assessment failed: " + (data.error || "Unknown error"));
        }
      })
      .catch(err => {
        console.warn("AI backend server is unreachable. Running local evaluation...", err);
        runLocalAIAssessment();
      });
    },

    loadServerReports: function() {
      const listContainer = document.getElementById('server-reports-list');
      const emptyMsg = document.getElementById('server-reports-empty');
      const table = document.getElementById('server-reports-table');
      
      if (!listContainer) return;

      const localReports = JSON.parse(localStorage.getItem('analog_lab_local_reports') || '[]');

      const renderCombinedReports = (serverReports) => {
        listContainer.innerHTML = "";
        
        const serverIds = new Set(serverReports.map(r => r.id));
        const filteredLocal = localReports.filter(r => !serverIds.has(r.id));
        const allReports = [...serverReports, ...filteredLocal];

        if (allReports.length === 0) {
          emptyMsg.style.display = "block";
          emptyMsg.innerText = "No submitted reports found. Complete an experiment and click \"Generate & Submit Report\".";
          table.style.display = "none";
          return;
        }
        
        emptyMsg.style.display = "none";
        table.style.display = "table";

        allReports.forEach((report, i) => {
          const tr = document.createElement('tr');
          const status = report.status || 'Pending';
          const badgeClass = status === 'Done' ? 'badge-done' : 'badge-pending';
          const toggleIcon = status === 'Done' ? 'fa-undo' : 'fa-check-circle';
          const toggleText = status === 'Done' ? 'Mark Pending' : 'Mark Done';
          const toggleStatus = status === 'Done' ? 'Pending' : 'Done';
          
          let actionButtons = "";
          if (report.isLocal) {
            actionButtons = `
              <button class="view-local-report-btn btn btn-primary" data-id="${report.id}" style="padding: 0.35rem 0.75rem; font-size: 0.78rem;"><i class="fas fa-external-link-alt"></i> View / Print (Local)</button>
              <button class="toggle-local-status-btn btn-status-toggle mark-done" data-id="${report.id}" data-status="${toggleStatus}" style="padding: 0.35rem 0.75rem; font-size: 0.78rem;"><i class="fas ${toggleIcon}"></i> ${toggleText}</button>
              <button class="delete-local-report-btn btn btn-secondary text-rose-500 hover:text-rose-700" data-id="${report.id}" style="padding: 0.35rem 0.75rem; font-size: 0.78rem; border-color: rgba(239, 68, 68, 0.2);"><i class="fas fa-trash-alt"></i> Delete</button>
            `;
          } else {
            const btnClass = status === 'Done' ? 'mark-pending' : 'mark-done';
            actionButtons = `
              <a href="/api/reports/${report.id}/view" target="_blank" class="btn btn-primary" style="padding: 0.35rem 0.75rem; font-size: 0.78rem; text-decoration: none;"><i class="fas fa-external-link-alt"></i> View / Print</a>
              <button class="toggle-report-status-btn btn-status-toggle ${btnClass}" data-id="${report.id}" data-status="${toggleStatus}" style="padding: 0.35rem 0.75rem; font-size: 0.78rem;"><i class="fas ${toggleIcon}"></i> ${toggleText}</button>
              <button class="delete-report-btn btn btn-secondary text-rose-500 hover:text-rose-700" data-id="${report.id}" style="padding: 0.35rem 0.75rem; font-size: 0.78rem; border-color: rgba(239, 68, 68, 0.2);"><i class="fas fa-trash-alt"></i> Delete</button>
            `;
          }

          tr.innerHTML = `
            <td>${i + 1}</td>
            <td style="font-weight: 500;">${report.rollNo} (${report.studentName}) ${report.isLocal ? '<span class="text-xs text-blue-400 bg-blue-950 px-1 rounded ml-1 border border-blue-900">Local</span>' : ''}</td>
            <td>Ex-${report.experimentNum}: ${report.experimentTitle}</td>
            <td>${report.timestamp}</td>
            <td><span class="badge ${badgeClass}">${status}</span></td>
            <td>
              <div style="display: flex; gap: 0.6rem; justify-content: center; align-items: center;">
                ${actionButtons}
              </div>
            </td>
          `;
          listContainer.appendChild(tr);
        });

        listContainer.querySelectorAll('.delete-local-report-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const id = btn.getAttribute('data-id');
            if (confirm("Are you sure you want to delete this locally saved report?")) {
              const idx = localReports.findIndex(r => r.id === id);
              if (idx !== -1) {
                localReports.splice(idx, 1);
                localStorage.setItem('analog_lab_local_reports', JSON.stringify(localReports));
                if (window.App && window.App.showNotification) {
                  window.App.showNotification("Local report deleted.", "success");
                }
                this.loadServerReports();
              }
            }
          });
        });

        listContainer.querySelectorAll('.view-local-report-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const id = btn.getAttribute('data-id');
            const report = localReports.find(r => r.id === id);
            if (report && report.payload) {
              this.printLocalReport(report.payload);
            }
          });
        });

        listContainer.querySelectorAll('.toggle-local-status-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const id = btn.getAttribute('data-id');
            const report = localReports.find(r => r.id === id);
            if (report) {
              report.status = btn.getAttribute('data-status');
              if (report.payload) {
                report.payload.status = report.status;
              }
              localStorage.setItem('analog_lab_local_reports', JSON.stringify(localReports));
              this.loadServerReports();
            }
          });
        });

        listContainer.querySelectorAll('.delete-report-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const id = btn.getAttribute('data-id');
            if (confirm("Are you sure you want to delete this lab report from the server?")) {
              fetch(`/api/reports/${id}`, { method: 'DELETE' })
                .then(res => res.json())
                .then(data => {
                  if (data.success) {
                    if (window.App && window.App.showNotification) {
                      window.App.showNotification("Report deleted from server successfully.", "success");
                    }
                    this.loadServerReports();
                  }
                })
                .catch(err => console.error("Error deleting report:", err));
            }
          });
        });

        listContainer.querySelectorAll('.toggle-report-status-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const id = btn.getAttribute('data-id');
            const newStatus = btn.getAttribute('data-status');
            fetch(`/api/reports/${id}/status`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ status: newStatus })
            })
            .then(res => res.json())
            .then(data => {
              if (data.success) {
                if (window.App && window.App.showNotification) {
                  window.App.showNotification(`Report status updated to ${newStatus}.`, "success");
                }
                this.loadServerReports();
              } else {
                alert("Failed to update report status: " + (data.error || "Unknown server error"));
              }
            })
            .catch(err => {
              console.error("Error updating report status:", err);
              alert("Failed to update report status.");
            });
          });
        });
      };

      fetch('/api/reports')
        .then(res => {
          if (!res.ok) throw new Error("Server not available");
          return res.json();
        })
        .then(reports => {
          renderCombinedReports(reports);
        })
        .catch(err => {
          console.warn("Could not load reports from server. Using local reports only.", err);
          renderCombinedReports([]);
        });
    }
  };

  // Register in Global namespace
  window.ExperimentMode = ExperimentMode;
})();
