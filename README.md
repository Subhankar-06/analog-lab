# Analog Communication Virtual Lab

A complete, production-quality, responsive Single Page Application (SPA) with a Node.js Express backend, designed for Electronics and Communication Engineering (ECE) students. This virtual laboratory enables interactive simulation of modulation schemes, sampling thresholds, noise analysis, and dynamic laboratory notebook persistence.

---

## 🚀 Features & Modules

### 1. Amplitude Modulation (AM) Simulator
- Supports **Standard AM (DSB-TC)**, **DSB-SC**, and **SSB-SC** modes.
- Real-time sliders for message amplitude ($A_m$), message frequency ($f_m$), carrier amplitude ($Ac$), and carrier frequency ($f_c$).
- Computes modulation index ($\mu$), carrier power ($P_c$), sideband power, and transmission efficiency ($\eta$) dynamically.
- Interactive waveforms for modulating, carrier, and modulated signals with real-time horizontal sweeps.

### 2. Frequency Modulation (FM) Simulator
- Real-time sliders for message amplitude ($A_m$), message frequency ($f_m$), carrier amplitude ($A_c$), carrier frequency ($f_c$), and frequency sensitivity ($k_f$).
- Computes peak frequency deviation ($\Delta f$), Carson's bandwidth ($B_T$), and FM modulation index ($\beta$) in real-time.
- Visualizes compression and expansion wave patterns.

### 3. Sampling Theorem & Aliasing Simulator
- Demonstrates Nyquist rate criteria ($f_s \ge 2 f_{max}$).
- Supports dual-tone test signals ($f_1$ and $f_2$) to study multi-frequency spectrums.
- Interactive regimes: **Under-sampling** (aliasing), **Critical sampling**, and **Over-sampling**.
- Reconstructs continuous waveforms from discrete samples using **Whittaker-Shannon (Sinc) interpolation**.
- Calculates and visualizes fold-back alias frequencies ($f_{alias}$).

### 4. Pulse Code Modulation (PCM) Simulator
- Full digitization chain walkthrough: **Sampling** (discrete time), **Quantization** (uniform mid-rise grid), and **Encoding** (serial binary bitstream).
- Configurable quantizer depth ($n = 2$ to $6$ bits, $L = 4$ to $64$ levels).
- Computes quantization step size ($\Delta$), maximum quantization error ($e_{q(\max)} = \pm \Delta / 2$), and Signal-to-Quantization Noise Ratio ($SQNR$) in decibels.
- Provides a sample-by-sample observation table and smooth DAC reconstruction filter outputs.

### 5. Noise & SNR Analyzer
- Injects Additive White Gaussian Noise (AWGN) generated via the **Box-Muller Transform**.
- Adjustable noise standard deviation ($\sigma$) slider.
- Computes signal power ($P_s$), noise power ($P_n$), and SNR in decibels ($SNR_{dB}$).
- Shows clean vs. corrupted noisy wave sweeps and compares signal vs. noise power in bar charts.

### 6. Bandwidth & Modulation Index Calculators
- **Bandwidth**: Compare SSB-SC, AM, and FM (Carson's) bandwidths side-by-side on comparative bar charts.
- **Modulation Index**: Calculate AM modulation depth ($\mu$) from peak-to-peak voltages ($V_{max}$, $V_{min}$). Displays a real-time animated oscilloscope AM envelope wave preview.

### 7. Virtual Workbook & Assessment
- **Student Credentials**: Input Name, Roll Number, Department, and Semester.
- **Dynamic Observation Table**: Save parameters and calculations directly into the active experiment log.
- **Report Persistence Backend**: Submits and pre-renders reports to the Express server.
- **Submitted Reports Archive**: View, print, or delete reports saved on the server.
- **Viva Voce Quiz**: Interactive section with standard ECE viva questions and toggling answer displays.

---

## 🛠️ Tech Stack

- **Frontend**: HTML5, Vanilla JavaScript (ES6+), Vanilla CSS3 (Custom Glassmorphism, Dark/Light variable support).
- **Libraries (CDN)**:
  - [Chart.js](https://www.chartjs.org/) (High-performance waveform and bar charting)
  - [KaTeX](https://katex.org/) (High-speed math formula rendering)
  - [FontAwesome 6](https://fontawesome.com/) (Vector iconography)
- **Backend**: Node.js, Express (static file hosting and JSON/HTML report filesystem endpoints).

---

## 🏁 How to Run Locally

### Prerequisites
Make sure [Node.js](https://nodejs.org/) is installed on your computer.

### Step 1: Clone or Extract the Project
Ensure all project files are located in a folder (e.g. `analog-communication-virtual-lab`).

### Step 2: Install Dependencies
Open a terminal in the project directory and run:
```bash
npm install
```

### Step 3: Start the Server
Launch the local Express server:
```bash
npm start
```

### Step 4: Open in Browser
Open your web browser and go to:
👉 **[http://localhost:8000/](http://localhost:8000/)**

---

## 📂 Project Directory Structure

```text
├── server.js               # Express API and server script
├── package.json            # Node project configuration
├── index.html              # Core single page app viewport container
├── styles.css              # Main glassmorphic theme stylesheet
├── app.js                  # SPA hash-router and theme controller
├── theory.js               # Objectives, theory details, and viva quizzes data
├── experiment.js           # Lab workbook observations logger and server integration
├── simulators/             # Interactive simulator scripts
│   ├── am.js               # Amplitude Modulation logic
│   ├── fm.js               # Frequency Modulation logic
│   ├── sampling.js         # Sampling Theorem & Sinc interpolation
│   ├── pcm.js              # PCM Quantizer and Encoding bitstream
│   ├── noise.js            # AWGN generator and SNR analyzer
│   └── calculators.js      # Bandwidth & Modulation index calculators
└── reports/                # PERSISTED FILES (Auto-created by server)
    ├── data/               # Raw report observations stored as JSON
    ├── html/               # Rendered printable HTML reports
    └── reports_index.json  # Main list index of submitted reports
```

---

## 📝 Lab Experiment Lifecycle

1. Enter your Name and Roll Number in the **Student Credentials** panel on the **Experiment Mode** page.
2. Select any experiment from the sidebar (e.g. **AM Modulation**).
3. Play with sliders, toggle settings (e.g. Standard AM vs. DSB-SC), and click **Record Observation** inside the control panel to capture the current state. Record at least 3-4 different configurations.
4. Go to **Experiment Mode** to verify your recorded table.
5. Write your **Observations & Conclusions** in the textbox.
6. Click **Generate & Submit Report**.
7. The backend will save your report permanently, display a success toast, and open a new tab with your report formatted for saving to PDF or printing.
8. Your report is now listed under **Submitted Lab Reports** at the bottom of the page, where you can view it or delete it anytime!

---

## 🌐 Deployment Guidelines

To deploy this application online so your classmates and instructors can use it:

### Deploy to Render (Free Tier)
1. Push this folder to a GitHub repository.
2. Sign in to [Render](https://render.com/) and create a new **Web Service**.
3. Link your GitHub repository.
4. Set the following configuration:
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Click **Deploy Web Service**. Render will host the portal online and provide a public URL!
