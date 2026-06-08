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

      // Submit report to server backend
      fetch('/api/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          if (window.App && window.App.showNotification) {
            window.App.showNotification("Lab Report submitted and saved on server successfully!", "success");
          }
          this.loadServerReports();
          window.open(data.viewUrl, '_blank');
        } else {
          alert("Failed to submit report: " + (data.error || "Unknown server error"));
        }
      })
      .catch(err => {
        console.error("Error submitting report:", err);
        alert("Failed to submit report. Please check if the Node.js backend server is running.");
      });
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

      fetch('/api/reports/analyze-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ experimentId: currentExp, logs: logs })
      })
      .then(res => res.json())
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
        aiBtn.innerHTML = originalText;
        aiBtn.disabled = false;
        console.error("AI Evaluation error:", err);
        alert("Failed to connect to the AI assessment service.");
      });
    },

    loadServerReports: function() {
      const listContainer = document.getElementById('server-reports-list');
      const emptyMsg = document.getElementById('server-reports-empty');
      const table = document.getElementById('server-reports-table');
      
      if (!listContainer) return;

      fetch('/api/reports')
        .then(res => res.json())
        .then(reports => {
          listContainer.innerHTML = "";
          
          if (!reports || reports.length === 0) {
            emptyMsg.style.display = "block";
            table.style.display = "none";
            return;
          }
          
          emptyMsg.style.display = "none";
          table.style.display = "table";

          reports.forEach((report, i) => {
            const tr = document.createElement('tr');
            const status = report.status || 'Pending';
            const badgeClass = status === 'Done' ? 'badge-done' : 'badge-pending';
            const toggleIcon = status === 'Done' ? 'fa-undo' : 'fa-check-circle';
            const toggleText = status === 'Done' ? 'Mark Pending' : 'Mark Done';
            const toggleStatus = status === 'Done' ? 'Pending' : 'Done';
            const btnClass = status === 'Done' ? 'mark-pending' : 'mark-done';

            tr.innerHTML = `
              <td>${i + 1}</td>
              <td style="font-weight: 500;">${report.rollNo} (${report.studentName})</td>
              <td>Ex-${report.experimentNum}: ${report.experimentTitle}</td>
              <td>${report.timestamp}</td>
              <td><span class="badge ${badgeClass}">${status}</span></td>
              <td>
                <div style="display: flex; gap: 0.6rem; justify-content: center; align-items: center;">
                  <a href="/api/reports/${report.id}/view" target="_blank" class="btn btn-primary" style="padding: 0.35rem 0.75rem; font-size: 0.78rem; text-decoration: none;"><i class="fas fa-external-link-alt"></i> View / Print</a>
                  <button class="toggle-report-status-btn btn-status-toggle ${btnClass}" data-id="${report.id}" data-status="${toggleStatus}" style="padding: 0.35rem 0.75rem; font-size: 0.78rem;"><i class="fas ${toggleIcon}"></i> ${toggleText}</button>
                  <button class="delete-report-btn btn btn-secondary text-rose-500 hover:text-rose-700" data-id="${report.id}" style="padding: 0.35rem 0.75rem; font-size: 0.78rem; border-color: rgba(239, 68, 68, 0.2);"><i class="fas fa-trash-alt"></i> Delete</button>
                </div>
              </td>
            `;
            listContainer.appendChild(tr);
          });

          // Bind delete listeners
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

          // Bind toggle status listeners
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
        })
        .catch(err => {
          console.error("Error loading server reports:", err);
          emptyMsg.style.display = "block";
          emptyMsg.innerText = "Failed to load reports from the server. Ensure the backend server is running.";
          table.style.display = "none";
        });
    }
  };

  // Register in Global namespace
  window.ExperimentMode = ExperimentMode;
})();
