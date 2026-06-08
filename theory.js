// theory.js - Theory, procedures, formulas, and Viva questions for all experiments
window.TheoryData = {
  am: {
    title: "Amplitude Modulation (AM)",
    objective: "To study and simulate Amplitude Modulation (AM) in the time domain, analyze the effects of varying modulation indices, and evaluate power distribution and transmission efficiency.",
    theory: "Amplitude Modulation (AM) is a process in which the amplitude of a high-frequency carrier wave is varied in accordance with the instantaneous amplitude of a low-frequency modulating (message) signal. The frequency and phase of the carrier signal remain constant. \n\nIn standard AM, the modulated carrier wave contains the carrier frequency component along with two sidebands: Upper Sideband (USB) at $f_c + f_m$ and Lower Sideband (LSB) at $f_c - f_m$. Under-modulation ($\\mu < 1$) allows envelope detection for easy demodulation. Over-modulation ($\\mu > 1$) leads to phase reversal and envelope distortion, making demodulation difficult.",
    formula: `
      <h4>Mathematical Expressions</h4>
      <ol style="padding-left: 1.2rem; margin-top: 0.5rem;">
        <li style="margin-bottom: 0.6rem;">
          <strong>Modulating (Message) Signal:</strong>
          $$m(t) = A_m \\cos(2\\pi f_m t)$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>Carrier Signal:</strong>
          $$c(t) = A_c \\cos(2\\pi f_c t)$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>AM Modulated Signal (Standard AM):</strong>
          $$s(t) = [A_c + A_m \\cos(2\\pi f_m t)] \\cos(2\\pi f_c t) = A_c [1 + \\mu \\cos(2\\pi f_m t)] \\cos(2\\pi f_c t)$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>Modulation Index ($\mu$):</strong>
          $$\\mu = \\frac{A_m}{A_c} = \\frac{V_{max} - V_{min}}{V_{max} + V_{min}}$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>Total Power ($P_t$):</strong>
          $$P_t = P_c \\left(1 + \\frac{\\mu^2}{2}\\right)$$
          <p style="font-size: 0.76rem; color: var(--text-secondary); margin-top: 0.2rem;">
            <em>(where $P_c = \\frac{A_c^2}{2R}$ is the carrier power, assuming load resistance $R = 1\\,\\Omega$)*</em>
          </p>
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>Transmission Efficiency ($\eta$):</strong>
          $$\\eta = \\frac{P_{\\text{sidebands}}}{P_t} = \\frac{\\mu^2}{2 + \\mu^2} \\times 100\\%$$
        </li>
      </ol>
    `,
    procedure: `
      <ol style="padding-left: 1.2rem;">
        <li style="margin-bottom: 0.5rem;">Select the <strong>AM Modulation Simulator</strong> from the sidebar.</li>
        <li style="margin-bottom: 0.5rem;">Set the Carrier Amplitude ($A_c$) and Carrier Frequency ($f_c$) to default values (e.g., $5\\text{ V}$, $100\\text{ Hz}$).</li>
        <li style="margin-bottom: 0.5rem;">Vary the Modulating Amplitude ($A_m$) using the slider and observe three distinct cases:
          <ul style="padding-left: 1.2rem; margin-top: 0.25rem;">
            <li style="margin-bottom: 0.2rem;"><strong>Under-modulation ($\mu < 1$):</strong> Set $A_m = 3\\text{ V}$ ($A_m < A_c$). Observe the modulated wave envelope.</li>
            <li style="margin-bottom: 0.2rem;"><strong>Critical modulation ($\mu = 1$):</strong> Set $A_m = 5\\text{ V}$ ($A_m = A_c$). The envelope touches zero at the troughs.</li>
            <li style="margin-bottom: 0.2rem;"><strong>Over-modulation ($\mu > 1$):</strong> Set $A_m = 7\\text{ V}$ ($A_m > A_c$). Notice the phase crossover and envelope distortion.</li>
          </ul>
        </li>
        <li style="margin-bottom: 0.5rem;">Toggle between modulation schemes: <strong>Standard AM</strong>, <strong>DSB-SC</strong> (Double Sideband Suppressed Carrier), and <strong>SSB-SC</strong> (Single Sideband Suppressed Carrier) to observe their waveforms.</li>
        <li style="margin-bottom: 0.5rem;">In <strong>Experiment Mode</strong>, input parameters, click <strong>Record Observation</strong> to save calculations into the table, and generate your lab report.</li>
      </ol>
    `,
    observation: "Observe the shape of the envelope of the AM wave. Note down the values of $V_{max}$ and $V_{min}$ directly from the modulated wave graph, calculate the modulation index $\\mu$, and observe how the power efficiency increases as $\\mu$ approaches 1, but distortion occurs if $\\mu > 1$.",
    result: "Amplitude Modulation has been successfully simulated and verified. The results demonstrate that as the modulation index increases towards 1, the transmission efficiency increases up to a maximum of 33.3% for standard AM. Beyond $\\mu = 1$, envelope distortion is observed.",
    viva: [
      {
        q: "What is the primary drawback of standard AM?",
        a: "The primary drawback of standard AM is its low power efficiency. The carrier component, which carries no message information, consumes at least 2/3 (66.7%) of the total transmitted power when $\\mu = 1$, and even more for $\\mu < 1$."
      },
      {
        q: "How does DSB-SC improve upon standard AM?",
        a: "Double Sideband Suppressed Carrier (DSB-SC) modulation suppresses the carrier component, transmitting only the sidebands. This increases power efficiency to 100% since all transmitted power is placed in the information-carrying sidebands."
      },
      {
        q: "Define Modulation Index and its practical limit for distortionless envelope detection.",
        a: "The Modulation Index ($\\mu$) is the ratio of the message signal amplitude to the carrier signal amplitude ($\\mu = A_m / A_c$). For distortionless envelope detection, $\\mu$ must be less than or equal to 1 ($0 \\le \\mu \\le 1$)."
      },
      {
        q: "What is the bandwidth of a standard AM wave?",
        a: "The transmission bandwidth of standard AM is $B_T = 2 f_m$, where $f_m$ is the maximum frequency component of the modulating signal."
      },
      {
        q: "What is SSB-SC and what are its advantages?",
        a: "Single Sideband Suppressed Carrier (SSB-SC) suppresses the carrier and one of the two sidebands. It requires only half the bandwidth of standard AM or DSB-SC ($B_T = f_m$) and is extremely power efficient, making it ideal for long-distance point-to-point voice communication."
      }
    ]
  },
  fm: {
    title: "Frequency Modulation (FM)",
    objective: "To study and simulate Frequency Modulation (FM), analyze the relationship between message amplitude and frequency deviation, and calculate bandwidth using Carson's Rule.",
    theory: "Frequency Modulation (FM) is a form of angle modulation where the instantaneous frequency of the high-frequency carrier wave is varied linearly with the instantaneous amplitude of the modulating (message) signal. The amplitude and phase of the carrier remain constant. \n\nWhen the message amplitude increases, the carrier frequency increases (compresses); when the message amplitude decreases, the carrier frequency decreases (stretches). This variation is governed by the frequency sensitivity factor $k_f$. Because information is stored in frequency deviations rather than amplitude variations, FM is highly immune to amplitude noise, which is common in communication channels.",
    formula: `
      <h4>Mathematical Expressions</h4>
      <ol style="padding-left: 1.2rem; margin-top: 0.5rem;">
        <li style="margin-bottom: 0.6rem;">
          <strong>Modulating (Message) Signal:</strong>
          $$m(t) = A_m \\cos(2\\pi f_m t)$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>Carrier Signal:</strong>
          $$c(t) = A_c \\cos(2\\pi f_c t)$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>FM Modulated Signal:</strong>
          $$s(t) = A_c \\cos\\left(2\\pi f_c t + \\beta \\sin(2\\pi f_m t)\\right)$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>Peak Frequency Deviation ($\\Delta f$):</strong>
          $$\\Delta f = k_f A_m$$
          <p style="font-size: 0.76rem; color: var(--text-secondary); margin-top: 0.2rem;">
            <em>(where $k_f$ is the frequency sensitivity in $\\text{Hz/V}$)*</em>
          </p>
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>Modulation Index ($\\beta$):</strong>
          $$\\beta = \\frac{\\Delta f}{f_m} = \\frac{k_f A_m}{f_m}$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>Transmission Bandwidth ($B_T$ - Carson's Rule):</strong>
          $$B_T = 2(\\Delta f + f_m) = 2(1 + \\beta) f_m$$
        </li>
      </ol>
    `,
    procedure: `
      <ol style="padding-left: 1.2rem;">
        <li style="margin-bottom: 0.5rem;">Select the <strong>FM Modulation Simulator</strong> from the sidebar.</li>
        <li style="margin-bottom: 0.5rem;">Set default carrier parameters ($A_c = 5\\text{ V}$, $f_c = 100\\text{ Hz}$).</li>
        <li style="margin-bottom: 0.5rem;">Vary the Modulating Amplitude ($A_m$) and observe how it increases the peak frequency deviation ($\\Delta f$). Notice the tighter wave compression (higher frequency) at positive message peaks and wider stretching (lower frequency) at negative peaks.</li>
        <li style="margin-bottom: 0.5rem;">Vary the Modulating Frequency ($f_m$) and observe its effect on the FM modulation index ($\\beta$) and total bandwidth ($B_T$).</li>
        <li style="margin-bottom: 0.5rem;">Adjust the frequency sensitivity ($k_f$) to see how it scales the frequency variations.</li>
        <li style="margin-bottom: 0.5rem;">In <strong>Experiment Mode</strong>, record parameters, calculate bandwidth using Carson's Rule, fill the observation table, and compile your report.</li>
      </ol>
    `,
    observation: "Observe the frequency variations of the FM wave. Identify the minimum frequency ($f_{min} = f_c - \\Delta f$) and maximum frequency ($f_{max} = f_c + \\Delta f$) from the graph. Verify that these match the mathematical predictions for different values of $A_m$ and $k_f$.",
    result: "Frequency Modulation has been successfully simulated. The carrier frequency is seen to vary dynamically with the message amplitude. The modulation index $\\beta$ varies inversely with message frequency $f_m$, and Carson's rule provides a good approximation of the required transmission bandwidth.",
    viva: [
      {
        q: "Why is FM bandwidth much larger than AM bandwidth?",
        a: "FM theoretically generates an infinite number of sidebands spaced at intervals of $f_m$ around the carrier. Therefore, it requires a larger bandwidth. Standard AM only has two sidebands and a bandwidth of exactly $2 f_m$."
      },
      {
        q: "What is Carson's Rule?",
        a: "Carson's Rule is an empirical formula that estimates the bandwidth of an angle-modulated signal. It states that $B_T \\approx 2(\\Delta f + f_m)$, which covers about 98% of the total power of the FM signal."
      },
      {
        q: "Compare Narrowband FM (NBFM) and Wideband FM (WBFM).",
        a: "Narrowband FM has a modulation index $\\beta \\le 0.5$, and its bandwidth is approximately $2 f_m$, similar to AM. Wideband FM has $\\beta > 0.5$, containing multiple sidebands, and its bandwidth is determined by Carson's rule."
      },
      {
        q: "How does FM offer better noise immunity than AM?",
        a: "Most atmospheric and industrial noises affect the amplitude of a signal. Since the information in an FM signal is encoded in its frequency variations, an FM receiver can use an amplitude limiter to clip off noise spikes without losing any message information."
      },
      {
        q: "What is the function of a frequency mixer or modulator?",
        a: "A frequency modulator varies the carrier frequency in proportion to the message voltage. It can be implemented using a Voltage Controlled Oscillator (VCO) or a varactor diode in an LC resonant circuit."
      }
    ]
  },
  sampling: {
    title: "Sampling Theorem & Aliasing",
    objective: "To verify the Nyquist-Shannon Sampling Theorem, observe under-sampling, correct sampling, and over-sampling, and visualize the distortion caused by aliasing.",
    theory: "The Nyquist-Shannon Sampling Theorem is a fundamental principle in digital signal processing. It states that a continuous, band-limited analog signal containing frequencies up to $f_{max}$ can be uniquely reconstructed from its discrete samples if it is sampled at a rate $f_s$ that is greater than or equal to twice the maximum frequency component: $f_s \\ge 2 f_{max}$. \n\nThe threshold rate $f_N = 2 f_{max}$ is called the **Nyquist Rate**. \n- **Over-sampling ($f_s > 2 f_{max}$):** Easy reconstruction; no spectral overlap.\n- **Critical sampling ($f_s = 2 f_{max}$):** The boundary condition, theoretically reconstructible but requires an ideal low-pass filter.\n- **Under-sampling ($f_s < 2 f_{max}$):** Triggers **aliasing**, where high-frequency components overlap in the frequency domain and masquerade as lower-frequency signals, causing permanent distortion.",
    formula: `
      <h4>Mathematical Expressions</h4>
      <ol style="padding-left: 1.2rem; margin-top: 0.5rem;">
        <li style="margin-bottom: 0.6rem;">
          <strong>Continuous Signal (Multi-tone option):</strong>
          $$x(t) = A_1 \\cos(2\\pi f_1 t) + A_2 \\cos(2\\pi f_2 t)$$
          <p style="font-size: 0.76rem; color: var(--text-secondary); margin-top: 0.2rem;">
            <em>Maximum frequency component: $f_{max} = \\max(f_1, f_2)$</em>
          </p>
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>Nyquist Rate ($f_N$):</strong>
          $$f_N = 2 f_{max}$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>Sampling Condition for Distortionless Reconstruction:</strong>
          $$f_s \\ge f_N$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>Aliased Frequency ($f_{\\text{alias}}$):</strong>
          <p style="font-size: 0.8rem; margin: 0.2rem 0;">If $f_s < 2 f_1$ for a single sine wave of frequency $f_1$, the reconstructed signal appears at:</p>
          $$f_{\\text{alias}} = |f_1 - n f_s| \\quad \\text{for } n \\in \\mathbb{Z}$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>Reconstruction (Whittaker-Shannon Interpolation):</strong>
          $$x_r(t) = \\sum_{n=-\\infty}^{\\infty} x(n T_s) \\text{sinc}\\left(\\frac{t - n T_s}{T_s}\\right) \\quad \\text{where } T_s = \\frac{1}{f_s}$$
        </li>
      </ol>
    `,
    procedure: `
      <ol style="padding-left: 1.2rem;">
        <li style="margin-bottom: 0.5rem;">Open the <strong>Sampling Theorem Simulator</strong> from the sidebar.</li>
        <li style="margin-bottom: 0.5rem;">Set the input frequency $f_1 = 10\\text{ Hz}$ (single tone) or adjust $f_2$ for dual-tone signal. Note that $f_{max} = 10\\text{ Hz}$, meaning the Nyquist rate is $20\\text{ Hz}$.</li>
        <li style="margin-bottom: 0.5rem;">Observe the three sampling regimes by adjusting the Sampling Frequency ($f_s$) slider:
          <ul style="padding-left: 1.2rem; margin-top: 0.25rem;">
            <li style="margin-bottom: 0.2rem;"><strong>Under-sampling (Aliasing):</strong> Set $f_s = 12\\text{ Hz}$ ($f_s < 20\\text{ Hz}$). Notice the reconstructed wave has a lower frequency than the original ($f_{\\text{alias}} = |10 - 12| = 2\\text{ Hz}$).</li>
            <li style="margin-bottom: 0.2rem;"><strong>Critical sampling:</strong> Set $f_s = 20\\text{ Hz}$. Observe that the sample points capture only the crests/troughs.</li>
            <li style="margin-bottom: 0.2rem;"><strong>Over-sampling:</strong> Set $f_s = 50\\text{ Hz}$ ($f_s > 20\\text{ Hz}$). Observe the sample points densely trace the original signal and the reconstructed wave is a perfect match.</li>
          </ul>
        </li>
        <li style="margin-bottom: 0.5rem;">Record parameters and reconstruction errors at different sampling rates in the <strong>Experiment Mode</strong> to complete the observation sheet.</li>
      </ol>
    `,
    observation: "Vary the sampling rate $f_s$ from $5\\text{ Hz}$ to $50\\text{ Hz}$ for a $10\\text{ Hz}$ sine wave. Observe the reconstructed waveform. Verify that for $f_s < 20\\text{ Hz}$, the reconstructed signal has a different, lower frequency (the alias frequency). Observe the density of discrete sample points.",
    result: "The Nyquist-Shannon Sampling Theorem has been successfully verified. When $f_s \\ge 2 f_{max}$, the original signal is reconstructed without loss of information. When $f_s < 2 f_{max}$, aliasing occurs, and the reconstructed signal exhibits frequency reduction and distortion.",
    viva: [
      {
        q: "What is Aliasing and how can it be avoided in practical systems?",
        a: "Aliasing is the overlap of spectral components when a signal is under-sampled ($f_s < 2 f_{max}$), causing high frequencies to appear as low frequencies in reconstruction. It can be avoided by: (1) Passing the analog signal through an Anti-Aliasing Low-Pass Filter to remove frequencies above $f_s/2$, and (2) Sampling at a rate higher than the Nyquist rate."
      },
      {
        q: "Define Nyquist Rate and Nyquist Interval.",
        a: "The Nyquist Rate is the minimum sampling rate required to avoid aliasing, which is twice the maximum frequency of the signal ($f_N = 2 f_{max}$). The Nyquist Interval is the maximum time spacing between successive samples: $T_N = 1/f_N = 1/(2 f_{max})$."
      },
      {
        q: "What is an aperture effect in sampling?",
        a: "In practical flat-top sampling, samples have a finite width rather than being ideal delta impulses. This finite width acts as a low-pass filter in the frequency domain, causing amplitude attenuation at high frequencies, which is known as the aperture effect. It is corrected using an equalizer filter."
      },
      {
        q: "Why do we use oversampling in CD players and modern ADCs?",
        a: "Oversampling simplifies the design of anti-aliasing and reconstruction filters. By using a very high sampling rate, the guard band between the signal spectrum and its replicas is widened, allowing cheap, low-order filters with slow roll-offs to be used instead of highly complex, sharp-cutoff analog filters."
      },
      {
        q: "What is the difference between Natural Sampling and Flat-Top Sampling?",
        a: "In Natural Sampling, the tops of the sampled pulses retain the shape of the analog wave. In Flat-Top Sampling, the tops of the pulses are completely flat, holding the instantaneous amplitude at the start of the sample period. Flat-top sampling is easier to design but introduces aperture distortion."
      }
    ]
  },
  pcm: {
    title: "Pulse Code Modulation (PCM)",
    objective: "To study the process of converting an analog signal to a digital format using Pulse Code Modulation (PCM) and evaluate quantization noise and reconstruction accuracy.",
    theory: "Pulse Code Modulation (PCM) is the standard method for converting analog signals into digital streams. It comprises three sequential operations:\n\n1. **Sampling:** Converting the continuous-time, continuous-amplitude signal $x(t)$ into a discrete-time, continuous-amplitude signal $x(n T_s)$ at intervals of $T_s$.\n2. **Quantization:** Mapping the continuous amplitude of samples into a finite set of $L = 2^n$ discrete levels. This introducing a rounding error called **Quantization Noise** ($e_q = x_q - x$). The step size is represented by $\\Delta$.\n3. **Encoding:** Assigning an $n$-bit binary codeword to represent each quantized level.\n\nDemodulation involves converting the binary stream back to quantized voltage levels (DAC) and passing the staircase signal through a low-pass reconstruction filter to smooth out high-frequency steps.",
    formula: `
      <h4>Mathematical Expressions</h4>
      <ol style="padding-left: 1.2rem; margin-top: 0.5rem;">
        <li style="margin-bottom: 0.6rem;">
          <strong>Number of Quantization Levels ($L$):</strong>
          $$L = 2^n \\quad \\text{(where } n \\text{ is the number of bits per sample)}$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>Quantization Step Size ($\\Delta$):</strong>
          $$\\Delta = \\frac{V_{max} - V_{min}}{L} = \\frac{2 A}{2^n}$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>Maximum Quantization Error (Noise):</strong>
          $$e_{q(\\max)} = \\pm \\frac{\\Delta}{2}$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>Quantization Noise Power ($P_n$):</strong>
          $$P_n = \\frac{\\Delta^2}{12}$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>Signal-to-Quantization Noise Ratio ($SQNR$):</strong>
          $$SQNR = \\frac{P_s}{P_n} = 1.5 \\times 2^{2n}$$
          <p style="font-size: 0.8rem; margin: 0.2rem 0;">In decibels (dB) for a sinusoid:</p>
          $$SQNR_{\\text{dB}} = 1.76 + 6.02 n \\quad \\text{dB}$$
        </li>
      </ol>
    `,
    procedure: `
      <ol style="padding-left: 1.2rem;">
        <li style="margin-bottom: 0.5rem;">Open the <strong>PCM Simulator</strong> from the sidebar.</li>
        <li style="margin-bottom: 0.5rem;">Adjust the Analog Signal Amplitude ($A = 4\\text{ V}$) and Frequency ($f = 2\\text{ Hz}$).</li>
        <li style="margin-bottom: 0.5rem;">Set the Sampling Rate to $20\\text{ Hz}$ and Quantization Bits ($n$) to $3$ bits ($L = 8$ levels).</li>
        <li style="margin-bottom: 0.5rem;">Observe the horizontal red gridlines indicating the quantization representation levels. Notice the staircase wave tracing the sample points.</li>
        <li style="margin-bottom: 0.5rem;">Review the <strong>Step-by-step Binary Encoding Table</strong> showing: Time, Analog Value, Quantized Level, Quantization Error, and the assigned $3$-bit Binary Code.</li>
        <li style="margin-bottom: 0.5rem;">Observe the scrolling <strong>Serial Bitstream</strong> generated dynamically.</li>
        <li style="margin-bottom: 0.5rem;">Increase the Quantization Bits ($n$) to $5$ or $6$ bits ($L = 32$ or $64$). Notice how the step size $\\Delta$ shrinks, the quantization error decreases, and the reconstructed wave becomes highly identical to the original analog input.</li>
        <li style="margin-bottom: 0.5rem;">Use <strong>Experiment Mode</strong> to record $SQNR$ values for $n = 2, 3, 4, 5, 6$ bits and verify the $6.02n$ dB rule.</li>
      </ol>
    `,
    observation: "Observe the staircase structure of the quantized signal. Look at the encoding table and find the sample with the maximum quantization error. Verify that the quantization error is always bounded by $\\pm \\Delta/2$. Note how the reconstructed wave improves as $n$ increases.",
    result: "Pulse Code Modulation has been simulated. The results confirm that the quantization step size decreases exponentially with the number of encoding bits. Each additional bit improves the Signal-to-Quantization Noise Ratio (SQNR) by approximately 6 dB, resulting in a cleaner reconstructed analog signal.",
    viva: [
      {
        q: "State the relationship between number of bits ($n$) and SQNR in PCM.",
        a: "For a sinusoidal input signal, the SQNR in dB is given by $SQNR_{\\text{dB}} = 1.76 + 6.02n$. This means that for every additional bit added to the encoder, the signal quality (SQNR) increases by approximately 6 dB (a factor of 4 in linear power scale)."
      },
      {
        q: "What is the difference between Uniform and Non-Uniform Quantization?",
        a: "In Uniform Quantization, the step size $\\Delta$ is constant throughout the signal dynamic range. In Non-Uniform Quantization, the step size is smaller for weak signals and larger for strong signals. Non-uniform quantization (like A-law and $\\mu$-law companding) improves the SNR for weak signals, which is crucial for voice communication."
      },
      {
        q: "What is Companding?",
        a: "Companding is a combination of Compressing and Expanding. The analog transmitter compresses the dynamic range of the signal (amplifying weak signals more than strong ones) before uniform quantization. The receiver expands it back to its original state after D/A conversion. This maintains a robust SNR across all speech levels."
      },
      {
        q: "What is Slope Overload Distortion in Delta Modulation?",
        a: "Delta Modulation is a 1-bit PCM scheme. Slope Overload Distortion occurs when the input signal rate of change is faster than what the step size of the modulator can track, resulting in a lag behind the input wave. It is corrected by increasing the step size or sampling rate."
      },
      {
        q: "What is the minimum transmission bandwidth required for a PCM signal?",
        a: "The minimum transmission bandwidth is $B_T = \\frac{n f_s}{2}$, where $n$ is the number of bits per sample and $f_s$ is the sampling frequency. This assumes transmission using Nyquist pulses."
      }
    ]
  },
  noise: {
    title: "Noise & SNR Analyzer",
    objective: "To investigate the effect of Additive White Gaussian Noise (AWGN) on analog signals, calculate signal and noise power, and measure Signal-to-Noise Ratio (SNR).",
    theory: "Noise is any unwanted electrical disturbance that corrupts the information-bearing signal during transmission. In communication engineering, the standard model is **Additive White Gaussian Noise (AWGN)**:\n- **Additive:** The noise voltage is added directly to the signal voltage: $y(t) = s(t) + n(t)$.\n- **White:** The noise has a flat power spectral density, meaning it contains equal power across all frequencies.\n- **Gaussian:** The instantaneous noise voltage values follow a Gaussian (normal) probability distribution with a mean of zero and a variance $\\sigma^2$ (which equals the noise power).\n\nThe **Signal-to-Noise Ratio (SNR)** is the ratio of signal power to noise power. It is the primary metric indicating signal quality in communication links.",
    formula: `
      <h4>Mathematical Expressions</h4>
      <ol style="padding-left: 1.2rem; margin-top: 0.5rem;">
        <li style="margin-bottom: 0.6rem;">
          <strong>Noisy Signal:</strong>
          $$y(t) = s(t) + n(t)$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>Signal Power ($P_s$):</strong>
          $$P_s = \\frac{1}{N} \\sum_{i=1}^{N} s(t_i)^2$$
          <p style="font-size: 0.76rem; color: var(--text-secondary); margin-top: 0.2rem;">
            <em>(For a pure sinusoidal carrier $P_s = \\frac{A^2}{2}$)</em>
          </p>
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>Noise Power ($P_n$):</strong>
          $$P_n = \\sigma^2 = \\frac{1}{N} \\sum_{i=1}^{N} n(t_i)^2$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>Signal-to-Noise Ratio (SNR):</strong>
          $$\\text{SNR}_{\\text{linear}} = \\frac{P_s}{P_n}$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>SNR in Decibels (dB):</strong>
          $$\\text{SNR}_{\\text{dB}} = 10 \\log_{10}\\left(\\frac{P_s}{P_n}\\right)$$
        </li>
      </ol>
    `,
    procedure: `
      <ol style="padding-left: 1.2rem;">
        <li style="margin-bottom: 0.5rem;">Select the <strong>Noise and SNR Analyzer</strong> from the sidebar.</li>
        <li style="margin-bottom: 0.5rem;">Set the Signal Amplitude ($A = 5\\text{ V}$) and Frequency ($f = 5\\text{ Hz}$).</li>
        <li style="margin-bottom: 0.5rem;">Observe the clean signal in the top graph and the noisy signal in the bottom graph.</li>
        <li style="margin-bottom: 0.5rem;">Gradually increase the Noise Level (Standard Deviation $\\sigma$) from $0.1\\text{ V}$ to $5.0\\text{ V}$ using the slider.</li>
        <li style="margin-bottom: 0.5rem;">Observe how the waveform becomes corrupted. Note the dynamic calculations: Signal Power ($P_s$), Noise Power ($P_n$), and $\\text{SNR}_{\\text{dB}}$ in real-time.</li>
        <li style="margin-bottom: 0.5rem;">Record these values in <strong>Experiment Mode</strong> for various noise levels.</li>
      </ol>
    `,
    observation: "Notice that as the noise standard deviation increases, the noise power $P_n$ increases quadratically (since $P_n = \\sigma^2$). This leads to a rapid drop in the SNR in dB. Observe the points where the signal is completely drowned in noise (negative dB SNR values).",
    result: "The effects of AWGN have been simulated. The Signal-to-Noise Ratio (SNR) decreases as noise variance increases. It is verified that when the noise standard deviation equals the signal RMS value, the SNR is 0 dB. Above this level, noise power exceeds signal power.",
    viva: [
      {
        q: "What does a negative SNR in dB mean?",
        a: "A negative SNR in dB (e.g., -5 dB) means that the noise power is greater than the signal power. This occurs when the ratio $P_s/P_n$ is less than 1. Although challenging, signals can still be retrieved from negative SNR environments using advanced DSP correlation and spread spectrum techniques."
      },
      {
        q: "Why is thermal noise modeled as White Gaussian Noise?",
        a: "Thermal noise is caused by the random thermal motion of electrons in conductors. By the Central Limit Theorem, the sum of billions of microscopic random movements results in a Gaussian probability distribution of voltage. It is 'white' because its power spectral density is flat up to extremely high frequencies (approx. $10^{13}$ Hz)."
      },
      {
        q: "Define Noise Figure (NF) and Noise Factor.",
        a: "Noise Factor ($F$) is the ratio of input SNR to output SNR of a system: $F = \\text{SNR}_{in} / \\text{SNR}_{out}$. The Noise Figure ($NF$) is the Noise Factor expressed in decibels: $NF_{\\text{dB}} = 10 \\log_{10}(F)$. It measures the amount of noise a device adds to the signal."
      },
      {
        q: "How does SNR limit channel capacity? State Shannon's Theorem.",
        a: "Shannon-Hartley Theorem states that the maximum error-free channel capacity $C$ in bits per second is limited by bandwidth $B$ and SNR: $C = B \\log_{2}(1 + \\text{SNR}_{\\text{linear}})$. This highlights that we can trade bandwidth for SNR to maintain a specific capacity."
      },
      {
        q: "What is a matched filter and why is it used?",
        a: "A matched filter is a linear filter designed to maximize the output SNR in the presence of additive noise. The impulse response of a matched filter is the time-reversed and delayed version of the transmitted signal."
      }
    ]
  },
  bw_calc: {
    title: "Bandwidth Calculator",
    objective: "To calculate and compare the transmission bandwidth requirements of various analog modulation schemes (AM, DSB, SSB, NBFM, WBFM) for different signal inputs.",
    theory: "Bandwidth is a critical resource in communication systems. Different modulation schemes consume different amounts of frequency spectrum to transmit the same message signal:\n- **Standard AM / DSB-SC:** Requires double the message bandwidth ($2 f_m$) because it transmits both upper and lower sidebands.\n- **SSB-SC:** Requires only $f_m$ because one sideband is suppressed, doubling spectral efficiency.\n- **FM:** Requires an infinite bandwidth theoretically, but in practice, Carson's rule provides a highly accurate estimate of the required bandwidth that contains 98% of the signal energy: $B_T = 2(\\Delta f + f_m)$.",
    formula: `
      <h4>Mathematical Expressions</h4>
      <ol style="padding-left: 1.2rem; margin-top: 0.5rem;">
        <li style="margin-bottom: 0.6rem;">
          <strong>Standard AM / DSB-SC Bandwidth:</strong>
          $$B_T = 2 f_m$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>SSB-SC Bandwidth:</strong>
          $$B_T = f_m$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>FM Bandwidth (Carson's Rule):</strong>
          $$B_T = 2(\\Delta f + f_m) = 2(1 + \\beta) f_m$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>Fractional Bandwidth:</strong>
          $$\\text{FB} = \\frac{B_T}{f_c}$$
        </li>
      </ol>
    `,
    procedure: `
      <ol style="padding-left: 1.2rem;">
        <li style="margin-bottom: 0.5rem;">Select the <strong>Bandwidth Calculator</strong> from the sidebar.</li>
        <li style="margin-bottom: 0.5rem;">Enter the Modulating Frequency ($f_m$) and Carrier Frequency ($f_c$).</li>
        <li style="margin-bottom: 0.5rem;">Enter the Frequency Deviation ($\\Delta f$) for FM calculations.</li>
        <li style="margin-bottom: 0.5rem;">Review the step-by-step mathematical computations rendered dynamically for AM, DSB-SC, SSB-SC, and FM.</li>
        <li style="margin-bottom: 0.5rem;">Analyze the comparative spectrum bar chart showing the relative width of each modulation type.</li>
        <li style="margin-bottom: 0.5rem;">Record different test configurations in the observation table in <strong>Experiment Mode</strong> to document spectral requirements.</li>
      </ol>
    `,
    observation: "Observe how doubling the modulating frequency $f_m$ doubles the bandwidth for AM, DSB-SC, and SSB-SC. Observe that for WBFM, the bandwidth is heavily dominated by the frequency deviation $\\Delta f$, whereas for NBFM, it approaches $2 f_m$.",
    result: "Calculated bandwidths show that SSB-SC is the most spectrally efficient analog modulation scheme, requiring exactly half the bandwidth of AM. FM requires the largest bandwidth, which is directly proportional to frequency deviation and modulating frequency.",
    viva: [
      {
        q: "Which analog modulation technique is most spectrally efficient?",
        a: "SSB-SC (Single Sideband Suppressed Carrier) is the most spectrally efficient, requiring a bandwidth of only $f_m$. This is half the bandwidth of standard AM/DSB-SC ($2 f_m$) and far less than FM."
      },
      {
        q: "What happens to WBFM bandwidth if the modulating signal amplitude is doubled?",
        a: "If the modulating amplitude ($A_m$) is doubled, the peak frequency deviation ($\\Delta f = k_f A_m$) doubles. According to Carson's rule, $B_T = 2(\\Delta f + f_m)$, so the bandwidth will increase significantly, especially in wideband systems where $\\Delta f \\gg f_m$."
      },
      {
        q: "Why can't we transmit an infinite number of sidebands in FM?",
        a: "While FM mathematically has infinite sidebands, sidebands beyond the Carson bandwidth ($B_T = 2(\\Delta f + f_m)$) contain negligible power (less than 1-2% of total power). Transmitting them would waste valuable frequency spectrum without providing any real improvement in signal quality."
      },
      {
        q: "What is Guard Band?",
        a: "A Guard Band is an unused frequency spectrum segment placed between adjacent communication channels to prevent crosstalk and frequency interference from overlapping sidebands."
      }
    ]
  },
  mod_calc: {
    title: "Modulation Index Calculator",
    objective: "To determine the modulation index of AM and FM signals from key oscilloscope/system parameters and verify their operation limits.",
    theory: "The Modulation Index indicates the depth of modulation. \n- In **AM**, it describes how much the carrier amplitude varies. It is computed from the maximum voltage ($V_{\\max}$) and minimum voltage ($V_{\\min}$) of the modulated envelope. If $\\mu > 1$, over-modulation occurs, resulting in severe distortion.\n- In **FM**, the modulation index $\\beta$ represents the peak phase deviation. Unlike AM, $\\beta$ can be much greater than 1 without causing distortion, allowing wideband FM to trade bandwidth for high noise immunity.",
    formula: `
      <h4>Mathematical Expressions</h4>
      <ol style="padding-left: 1.2rem; margin-top: 0.5rem;">
        <li style="margin-bottom: 0.6rem;">
          <strong>AM Modulation Index ($\\mu$ - Envelope Method):</strong>
          $$\\mu = \\frac{V_{max} - V_{min}}{V_{max} + V_{min}}$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>AM Voltages in terms of carrier and message amplitude:</strong>
          $$V_{max} = A_c + A_m \\quad \\text{and} \\quad V_{min} = A_c - A_m$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>FM Modulation Index ($\\beta$):</strong>
          $$\\beta = \\frac{\\Delta f}{f_m}$$
        </li>
        <li style="margin-bottom: 0.6rem;">
          <strong>Phase Deviation in FM:</strong>
          $$\\Delta \\theta = \\beta \\quad \\text{radians}$$
        </li>
      </ol>
    `,
    procedure: `
      <ol style="padding-left: 1.2rem;">
        <li style="margin-bottom: 0.5rem;">Select the <strong>Modulation Index Calculator</strong> from the sidebar.</li>
        <li style="margin-bottom: 0.5rem;">For AM calculation: Vary $V_{max}$ and $V_{min}$ using the sliders. Observe the computed modulation index $\\mu$, carrier amplitude $A_c$, message amplitude $A_m$, and the dynamic system categorization (Under, Critical, Over, or No modulation).</li>
        <li style="margin-bottom: 0.5rem;">Review the oscilloscope drawing panel at the bottom showing the visual envelope and arrows of $V_{max}$ and $V_{min}$.</li>
        <li style="margin-bottom: 0.5rem;">For FM calculation: Vary the Frequency Deviation ($\\Delta f$) and the Modulating Frequency ($f_m$) to compute $\\beta$.</li>
        <li style="margin-bottom: 0.5rem;">Fill the observation table in <strong>Experiment Mode</strong> for various test cases to verify the calculations.</li>
      </ol>
    `,
    observation: "Vary $V_{max}$ and $V_{min}$ values. Note that when $V_{min} = 0$, $\\mu = 1$ (critical modulation). When $V_{min} > 0$, $\\mu < 1$. When $V_{min}$ goes negative (conceptually, or if the wave crosses zero, represented by $V_{max} < 2 A_m$), it indicates overmodulation.",
    result: "The modulation index calculators have been successfully verified. For AM, the envelope method provides a direct way to compute $\\mu$ from oscilloscope readings. For FM, the ratio of deviation to frequency successfully determines the modulation index $\\beta$, which defines narrowband vs. wideband FM regimes.",
    viva: [
      {
        q: "How can you measure the AM modulation index using an oscilloscope?",
        a: "The AM modulation index can be measured on an oscilloscope using two methods: (1) **Time-Domain Method:** Measure the peak-to-peak maximum ($V_{\\max}$) and minimum ($V_{\\min}$) of the envelope and use $\\mu = (V_{\\max} - V_{\\min})/(V_{\\max} + V_{\\min})$. (2) **Trapezoidal Method (XY Mode):** Apply message to X-axis and AM to Y-axis. The resulting trapezoid has vertical heights $L_1$ and $L_2$; then $\\mu = (L_1 - L_2)/(L_1 + L_2)$."
      },
      {
        q: "What is the physical meaning of a modulation index of 0?",
        a: "A modulation index of 0 means no modulation is taking place. The carrier wave remains a constant-amplitude, constant-frequency sine wave, and no message signal is being transmitted."
      },
      {
        q: "Can the FM modulation index $\\beta$ be less than 1?",
        a: "Yes. When $\\beta < 0.5$ (or less than 1), it is called Narrowband FM (NBFM). In NBFM, the bandwidth is narrow ($2 f_m$) and only the first pair of sidebands is significant, resembling AM."
      },
      {
        q: "What is the relationship between carrier power and total power in AM when $\\mu = 0.5$?",
        a: "The total power is $P_t = P_c(1 + \\mu^2/2)$. For $\\mu = 0.5$, $P_t = P_c(1 + 0.25/2) = P_c(1 + 0.125) = 1.125 P_c$. The carrier power is $P_c$, which is $1/1.125 \\approx 88.9\\%$ of the total power. Only $11.1\\%$ of the power is in the sidebands."
      }
    ]
  }
};
