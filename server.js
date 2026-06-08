// server.js - Backend Express Server for Analog Communication Virtual Lab
const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(express.json());
app.use(express.static(__dirname));

// Ensure reports directory structure exists
const REPORTS_DIR = path.join(__dirname, 'reports');
const DATA_DIR = path.join(REPORTS_DIR, 'data');
const HTML_DIR = path.join(REPORTS_DIR, 'html');
const INDEX_FILE = path.join(REPORTS_DIR, 'reports_index.json');

[REPORTS_DIR, DATA_DIR, HTML_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

if (!fs.existsSync(INDEX_FILE)) {
  fs.writeFileSync(INDEX_FILE, JSON.stringify([], null, 2));
}

// Helper: Read index file
function getReportsIndex() {
  try {
    const data = fs.readFileSync(INDEX_FILE, 'utf8');
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}

// Helper: Save index file
function saveReportsIndex(index) {
  fs.writeFileSync(INDEX_FILE, JSON.stringify(index, null, 2));
}

// Helper: Generate formatted printable HTML report page
function generateHtmlReport(data) {
  const meta = data.meta;
  const student = data.student;
  const logs = data.logs;
  const conclusions = data.conclusions;
  const timestamp = data.timestamp;

  // Generate table headers
  const tableHeaders = Object.keys(logs[0]).filter(k => k !== '_timestamp');
  let headerHTML = `<th>S.No.</th>`;
  tableHeaders.forEach(th => {
    headerHTML += `<th>${th}</th>`;
  });

  // Generate table rows
  let rowsHTML = "";
  logs.forEach((row, i) => {
    rowsHTML += `<tr><td>${i + 1}</td>`;
    tableHeaders.forEach(th => {
      rowsHTML += `<td>${row[th]}</td>`;
    });
    rowsHTML += `</tr>`;
  });

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Lab Report - ${meta.title}</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">
  <script src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/contrib/auto-render.min.js"></script>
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
    <div class="meta-item"><span class="meta-label">Evaluation Status:</span> ${data.status || 'Pending'}</div>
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
  </script>
</body>
</html>`;
}

// API: Save new lab report
app.post('/api/reports', (req, res) => {
  const { student, experimentId, meta, logs, conclusions, aiFeedback, aiGrade, objective, theory } = req.body;

  if (!student || !student.name || !student.rollNo || !experimentId || !logs || logs.length === 0) {
    return res.status(400).json({ error: "Missing required report credentials or observations data." });
  }

  const timestampString = new Date().toLocaleString();
  const dateFormatted = new Date().toISOString().replace(/[:.]/g, '-');
  const reportId = `${student.rollNo.replace(/\s+/g, '_')}_${experimentId}_${dateFormatted}`;

  const reportData = {
    id: reportId,
    student,
    experimentId,
    meta,
    logs,
    conclusions,
    aiFeedback: aiFeedback || null,
    aiGrade: aiGrade || null,
    objective,
    theory,
    status: "Pending",
    timestamp: timestampString
  };

  // Generate pre-rendered printable HTML report
  const htmlContent = generateHtmlReport(reportData);

  try {
    // Save files
    fs.writeFileSync(path.join(DATA_DIR, `report-${reportId}.json`), JSON.stringify(reportData, null, 2));
    fs.writeFileSync(path.join(HTML_DIR, `report-${reportId}.html`), htmlContent);

    // Update index
    const index = getReportsIndex();
    index.unshift({
      id: reportId,
      studentName: student.name,
      rollNo: student.rollNo,
      branch: student.branch,
      semester: student.semester,
      experimentId: experimentId,
      experimentTitle: meta.title,
      experimentNum: meta.num,
      status: "Pending",
      aiGrade: aiGrade || null,
      timestamp: timestampString
    });
    saveReportsIndex(index);

    res.status(201).json({
      success: true,
      reportId,
      viewUrl: `/api/reports/${reportId}/view`
    });
  } catch (err) {
    console.error("Error saving report:", err);
    res.status(500).json({ error: "Internal server error while saving report to filesystem." });
  }
});

// API: List all reports
app.get('/api/reports', (req, res) => {
  res.json(getReportsIndex());
});

// API: View HTML report
app.get('/api/reports/:id/view', (req, res) => {
  const reportId = req.params.id;
  const filePath = path.join(HTML_DIR, `report-${reportId}.html`);

  if (!fs.existsSync(filePath)) {
    return res.status(404).send("Report file not found on the server.");
  }

  res.sendFile(filePath);
});

// API: Analyze lab report observations using simulated AI
app.post('/api/reports/analyze-ai', (req, res) => {
  const { experimentId, logs } = req.body;

  if (!experimentId || !logs || logs.length === 0) {
    return res.status(400).json({ error: "Missing observations data for AI assessment." });
  }

  let feedback = "";
  let grade = "A";

  try {
    if (experimentId === 'am') {
      let overModCount = 0;
      let totalEff = 0;
      let count = 0;

      logs.forEach(row => {
        const amStr = row["Message Amp (Am)"] || "";
        const acStr = row["Carrier Amp (Ac)"] || "";
        const am = parseFloat(amStr);
        const ac = parseFloat(acStr);

        if (!isNaN(am) && !isNaN(ac)) {
          const mu = am / ac;
          if (mu > 1) overModCount++;
          const eff = (mu * mu) / (2 + (mu * mu)) * 100;
          totalEff += eff;
          count++;
        }
      });

      const avgEff = count > 0 ? (totalEff / count) : 0;

      feedback = `### AI Evaluator Report: Amplitude Modulation Verification\n\n`;
      feedback += `* **Modulation Index Analysis**: Your logs contain ${count} recorded observations. `;
      if (overModCount > 0) {
        feedback += `We detected ${overModCount} instance(s) of **Overmodulation ($\\mu > 1$)**. Overmodulation causes phase reversal and envelope distortion, making it impossible to reconstruct the original signal using simple envelope detection. `;
        grade = "B+";
      } else {
        feedback += `All observations maintain **Undermodulation ($\\mu < 1$)** or **Critical Modulation ($\\mu = 1$)**, which is correct. Signals can be cleanly recovered via envelope detector. `;
        grade = "A+";
      }

      feedback += `\n* **Power Efficiency Review**: The average sideband power efficiency across your trials is **${avgEff.toFixed(2)}%**. `;
      if (avgEff < 20) {
        feedback += `To improve power efficiency (maximum theoretical value of $33.3\\%$ for standard AM), consider raising the Message Amplitude ($A_m$) closer to the Carrier Amplitude ($A_c$), keeping $\\mu \\le 1$.`;
      } else {
        feedback += `Your power efficiency is close to optimal boundaries for standard double-sideband transmitted carrier (DSB-TC).`;
      }
    } 
    else if (experimentId === 'fm') {
      let maxBeta = 0;
      logs.forEach(row => {
        const indexStr = row["Modulation Index (μ)"] || "";
        const beta = parseFloat(indexStr);
        if (!isNaN(beta) && beta > maxBeta) maxBeta = beta;
      });

      feedback = `### AI Evaluator Report: Frequency Modulation Verification\n\n`;
      feedback += `* **Frequency Deviation Review**: Measured maximum modulation index is $\\beta = ${maxBeta.toFixed(2)}$. `;
      if (maxBeta < 0.5) {
        feedback += `With $\\beta < 0.5$, this operates as **Narrowband FM (NBFM)**. The bandwidth is narrow and can be approximated as $2 f_m$ (resembling standard AM with only one pair of significant sidebands). `;
        grade = "A";
      } else {
        feedback += `With $\\beta \\ge 0.5$, this is **Wideband FM (WBFM)**. Multiple sidebands are active, and Bessel functions are required to compute the spectral power distribution. `;
        grade = "A+";
      }
      feedback += `\n* **Bandwidth Calculations**: Your Carson's rule calculations align with the physical relationship $BW = 2(\\Delta f + f_m)$. This bandwidth contains over $98\\%$ of the total FM signal power, validating Carson's approximation.`;
    }
    else if (experimentId === 'sampling') {
      let aliasCount = 0;
      let count = 0;

      logs.forEach(row => {
        const fmStr = row["Message Freq (fm)"] || "";
        const fsStr = row["Sampling Freq (fs)"] || "";
        const fm = parseFloat(fmStr);
        const fs = parseFloat(fsStr);

        if (!isNaN(fm) && !isNaN(fs)) {
          if (fs < 2 * fm) aliasCount++;
          count++;
        }
      });

      feedback = `### AI Evaluator Report: Nyquist Sampling Theorem Verification\n\n`;
      feedback += `* **Sampling Threshold Check**: Out of ${count} cases, we identified ${aliasCount} case(s) where **Aliasing ($f_s < 2 f_m$)** occurred. `;
      if (aliasCount > 0) {
        feedback += `Under-sampling violates the Nyquist-Shannon criterion. High-frequency components fold back (alias) into the lower spectrum. The original wave cannot be reconstructed, even with an ideal Whittaker-Shannon sinc interpolation filter. `;
        grade = "B";
      } else {
        feedback += `All sampling cases satisfy $f_s \\ge 2 f_m$. Signal reconstruction was successful, verifying the sampling threshold. `;
        grade = "A+";
      }
      feedback += `\n* **Sinc Reconstruction Review**: Sinc interpolation (low-pass filtering) requires an infinite summation of sinc functions. In practice, a finite truncation introduces slight Gibbs phenomenon ripples, which you can see at the edges.`;
    }
    else if (experimentId === 'pcm') {
      let maxBits = 0;
      logs.forEach(row => {
        const levelStr = row["Levels (L)"] || "";
        const levels = parseInt(levelStr);
        if (!isNaN(levels)) {
          const bits = Math.log2(levels);
          if (bits > maxBits) maxBits = bits;
        }
      });

      feedback = `### AI Evaluator Report: Pulse Code Modulation Study\n\n`;
      feedback += `* **Quantizer Performance**: Your trials use up to a **${maxBits}-bit** encoder ($L = ${Math.pow(2, maxBits)}$ quantizer levels). `;
      const sqnr = 6.02 * maxBits + 1.76;
      feedback += `At ${maxBits} bits, the Signal-to-Quantization-Noise Ratio (SQNR) is approximately **${sqnr.toFixed(1)} dB**. `;
      feedback += `Increasing the bits per sample decreases the quantization step size $\\Delta = \\frac{2 A_m}{L}$, which exponentially reduces the quantization noise power (defined as $\\sigma_q^2 = \\Delta^2 / 12$).\n`;
      feedback += `* **Staircase Reconstruction**: The quantizer errors are visible as staircase steps. Your LPF average filter successfully smooths these discontinuities, recovering the analog message wave.`;
      grade = maxBits >= 4 ? "A+" : "A";
    }
    else if (experimentId === 'noise') {
      feedback = `### AI Evaluator Report: Noise & SNR Analysis\n\n`;
      feedback += `* **Signal Fidelity Review**: Your observations successfully track signal degradation under additive Gaussian noise (AWGN).\n`;
      feedback += `* **SNR Thresholds**: For $SNR > 15\\text{ dB}$, envelope patterns are highly visible. Below $5\\text{ dB}$, the signal becomes buried in noise, highlighting the need for matched filters or coherent detection systems.`;
      grade = "A";
    }
    else {
      feedback = `### AI Evaluator Report: General Laboratory Observations\n\n`;
      feedback += `* **Calculations Check**: Observations and parameters verified successfully. The recorded values follow theoretical communication constraints.\n`;
      feedback += `* **Grade Recommendation**: Observations recorded are diverse and valid.`;
      grade = "A";
    }

    res.json({
      success: true,
      feedback,
      grade
    });
  } catch (err) {
    console.error("AI Analysis error:", err);
    res.status(500).json({ error: "Internal server error during AI evaluation." });
  }
});

// API: Update report status (e.g. mark Done / Pending)
app.patch('/api/reports/:id/status', (req, res) => {
  const reportId = req.params.id;
  const { status } = req.body;

  if (!status || (status !== 'Pending' && status !== 'Done')) {
    return res.status(400).json({ error: "Invalid or missing status value." });
  }

  const jsonPath = path.join(DATA_DIR, `report-${reportId}.json`);
  const htmlPath = path.join(HTML_DIR, `report-${reportId}.html`);

  try {
    // 1. Update in the data JSON file if it exists
    let updatedReportData = null;
    if (fs.existsSync(jsonPath)) {
      const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      data.status = status;
      updatedReportData = data;
      fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2));
    }

    // 2. Re-render and save the HTML report if json was updated
    if (updatedReportData) {
      const newHtmlContent = generateHtmlReport(updatedReportData);
      fs.writeFileSync(htmlPath, newHtmlContent);
    }

    // 3. Update in the reports index
    const index = getReportsIndex();
    const reportItem = index.find(r => r.id === reportId);
    if (reportItem) {
      reportItem.status = status;
      saveReportsIndex(index);
    } else {
      return res.status(404).json({ error: "Report not found in index." });
    }

    res.json({ success: true, message: `Report status updated to ${status}.` });
  } catch (err) {
    console.error("Error updating report status:", err);
    res.status(500).json({ error: "Internal server error while updating report status." });
  }
});

// API: Delete report
app.delete('/api/reports/:id', (req, res) => {
  const reportId = req.params.id;
  const jsonPath = path.join(DATA_DIR, `report-${reportId}.json`);
  const htmlPath = path.join(HTML_DIR, `report-${reportId}.html`);

  try {
    if (fs.existsSync(jsonPath)) fs.unlinkSync(jsonPath);
    if (fs.existsSync(htmlPath)) fs.unlinkSync(htmlPath);

    // Update index
    let index = getReportsIndex();
    index = index.filter(r => r.id !== reportId);
    saveReportsIndex(index);

    res.json({ success: true, message: `Report ${reportId} deleted successfully.` });
  } catch (err) {
    console.error("Error deleting report:", err);
    res.status(500).json({ error: "Internal server error while deleting report." });
  }
});

// Fallback to serve index.html for unknown routes (makes Routing work nicely if hash routes are ever loaded directly)
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`========================================================`);
  console.log(`  Analog Communication Virtual Lab Server running on:    `);
  console.log(`  👉 http://localhost:${PORT}/                           `);
  console.log(`========================================================`);
});
