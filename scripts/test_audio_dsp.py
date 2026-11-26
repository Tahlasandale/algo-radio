#!/usr/bin/env python3
"""
DSP Audio Signal Analyzer for Algo Radio
High-speed in-browser WebAudio rendering and Python NumPy spectral analysis.
"""

import os
import sys
import time
import math
import base64
import http.server
import socketserver
import threading
import functools
import numpy as np
import scipy.io.wavfile as wavfile
from playwright.sync_api import sync_playwright

PORT = 8810
BASE_DIR = '/home/bison/Documents/dev/algo-radio'
PREVIEWS_DIR = os.path.join(BASE_DIR, 'assets/previews')
os.makedirs(PREVIEWS_DIR, exist_ok=True)

class SilentHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

def start_server():
    handler = functools.partial(SilentHandler, directory=BASE_DIR)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(('', PORT), handler)
    server_thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    server_thread.start()
    return httpd

def analyze_dsp(res, name):
    dur = res['dur']
    sr = res['sr']
    peak = res['peak']
    rms = res['rms']
    dc_offset = res['dcOffset']
    nan_count = res['nanCount']
    inf_count = res['infCount']
    max_silence_sec = res['maxSilenceSec']

    peak_db = 20 * math.log10(peak) if peak > 1e-9 else -99.0
    rms_db = 20 * math.log10(rms) if rms > 1e-9 else -99.0
    crest_db = peak_db - rms_db

    # Save WAV preview from base64
    raw_bytes = base64.b64decode(res['previewB64'])
    audio_int16 = np.frombuffer(raw_bytes, dtype=np.int16).reshape(-1, 2)
    safe_name = name.lower().replace(" ", "_").replace("-", "_")
    wav_path = os.path.join(PREVIEWS_DIR, f"{safe_name}.wav")
    wavfile.write(wav_path, sr, audio_int16)

    # Spectral analysis on mono slice in Python from the 10s preview
    eff_sr = float(sr)
    mono = (audio_int16[:, 0].astype(np.float32) + audio_int16[:, 1].astype(np.float32)) / (2.0 * 32768.0)
    fft_vals = np.abs(np.fft.rfft(mono))
    freqs = np.fft.rfftfreq(len(mono), 1.0 / eff_sr)

    bands = {
        'sub': (20, 60),
        'bass': (60, 250),
        'low_mid': (250, 500),
        'mid': (500, 2000),
        'high': (2000, 8000),
        'air': (8000, 20000)
    }

    total_energy = float(np.sum(fft_vals ** 2)) + 1e-9
    band_pcts = {}
    for b_name, (low, high) in bands.items():
        idx = np.where((freqs >= low) & (freqs < high))[0]
        b_energy = float(np.sum(fft_vals[idx] ** 2))
        band_pcts[b_name] = round((b_energy / total_energy) * 100, 1)

    # Criteria evaluation
    status = "OK"
    issues = []

    if nan_count > 0 or inf_count > 0:
        status = "FAIL"
        issues.append(f"NaN/Inf: {nan_count}/{inf_count}")

    if peak > 1.02:
        status = "FAIL" if peak > 1.15 else "WARN"
        issues.append(f"Clipping: peak={peak_db:.2f}dBFS")

    if peak_db < -6.0:
        status = "WARN"
        issues.append(f"Low peak volume: {peak_db:.1f}dBFS")

    if rms_db < -22.0:
        status = "WARN"
        issues.append(f"Too quiet: RMS={rms_db:.1f}dBFS")

    if dc_offset > 0.02:
        status = "WARN"
        issues.append(f"DC offset: {dc_offset:.4f}")

    if max_silence_sec > 2.5:
        status = "FAIL"
        issues.append(f"Excessive silence gap: {max_silence_sec:.1f}s")

    bass_energy = band_pcts['sub'] + band_pcts['bass']
    if bass_energy < 1.0:
        status = "FAIL"
        issues.append(f"Missing bass: {bass_energy}%")

    min_high = 0.05
    high_energy = band_pcts['high'] + band_pcts['air']
    if high_energy < min_high:
        status = "FAIL"
        issues.append(f"Missing highs: {high_energy}% (min {min_high}%)")

    return {
        'name': name,
        'dur': round(dur, 1),
        'peak_db': round(peak_db, 2),
        'rms_db': round(rms_db, 2),
        'crest_db': round(crest_db, 2),
        'dc_offset': round(dc_offset, 5),
        'band_pcts': band_pcts,
        'max_silence_sec': round(max_silence_sec, 1),
        'wav_path': wav_path,
        'status': status,
        'issues': issues
    }

def run_tests():
    styles_to_test = [
        # House styles
        "Deep house",
        "Classic house",
        "Tech house",
        "Acid house",
        "Progressive house",
        # Trance styles
        "Psytrance",
        "Uplifting trance",
        # Techno styles
        "Peak-time techno",
        "Dub techno",
        # Lo-fi styles
        "Lo-fi chill",
        "Lo-fi jazz"
    ]

    print("=================================================================")
    print("      ALGO RADIO - HIGH-SPEED DSP AUDIO SIGNAL AUDIT            ")
    print("=================================================================")
    print(f"Testing {len(styles_to_test)} styles through Chromium WebAudio engine...")
    print(f"Previews saved to: {PREVIEWS_DIR}\n")

    httpd = start_server()
    time.sleep(0.5)

    results = []
    has_failures = False

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path='/usr/bin/chromium', headless=True)
        page = browser.new_page()
        page.goto(f'http://localhost:{PORT}/index.html', wait_until='domcontentloaded')
        page.wait_for_function('typeof makeTrack === "function"')

        for style in styles_to_test:
            print(f"Rendering: {style.ljust(22)} ... ", end="", flush=True)
            t_start = time.time()

            res = page.evaluate("""async (style) => {
                const T = await makeTrack(style, 16);
                const buf = T.buf;
                const sr = buf.sampleRate;
                const l = buf.getChannelData(0);
                const r = buf.getChannelData(1);
                const n = l.length;
                
                let peakL = 0, peakR = 0, sumSqL = 0, sumSqR = 0, sumL = 0, sumR = 0;
                let nanCount = 0, infCount = 0;
                
                for (let i = 0; i < n; i++) {
                    const sl = l[i], sr_samp = r[i];
                    if (isNaN(sl) || isNaN(sr_samp)) nanCount++;
                    if (!isFinite(sl) || !isFinite(sr_samp)) infCount++;
                    const absL = Math.abs(sl), absR = Math.abs(sr_samp);
                    if (absL > peakL) peakL = absL;
                    if (absR > peakR) peakR = absR;
                    sumSqL += sl * sl;
                    sumSqR += sr_samp * sr_samp;
                    sumL += sl;
                    sumR += sr_samp;
                }
                
                const peak = Math.max(peakL, peakR);
                const rmsL = Math.sqrt(sumSqL / n);
                const rmsR = Math.sqrt(sumSqR / n);
                const rms = Math.max(rmsL, rmsR);
                const dcOffset = Math.max(Math.abs(sumL / n), Math.abs(sumR / n));
                
                const blockSize = Math.floor(sr * 0.5);
                let maxConsecSilence = 0, curSilence = 0;
                for (let i = 0; i < n - blockSize; i += blockSize) {
                    let bSumSq = 0;
                    for (let j = 0; j < blockSize; j++) {
                        const m = (l[i + j] + r[i + j]) * 0.5;
                        bSumSq += m * m;
                    }
                    const bRms = Math.sqrt(bSumSq / blockSize);
                    if (bRms < 0.005) {
                        curSilence++;
                        if (curSilence > maxConsecSilence) maxConsecSilence = curSilence;
                    } else {
                        curSilence = 0;
                    }
                }
                
                const startS = Math.floor(Math.min(sr * 8, Math.max(0, n - sr * 10)));
                const prevN = Math.min(n - startS, sr * 10);
                const pcm16 = new Int16Array(prevN * 2);
                for (let i = 0; i < prevN; i++) {
                    pcm16[i * 2] = Math.max(-32768, Math.min(32767, l[startS + i] * 32767));
                    pcm16[i * 2 + 1] = Math.max(-32768, Math.min(32767, r[startS + i] * 32767));
                }
                
                let binary = '';
                const bytes = new Uint8Array(pcm16.buffer);
                const bLen = bytes.byteLength;
                for (let i = 0; i < bLen; i += 8192) {
                    binary += String.fromCharCode.apply(null, bytes.subarray(i, Math.min(i + 8192, bLen)));
                }
                const previewB64 = btoa(binary);

                return {
                    dur: n / sr,
                    sr,
                    peak,
                    rms,
                    dcOffset,
                    nanCount,
                    infCount,
                    maxSilenceSec: maxConsecSilence * 0.5,
                    previewB64
                };
            }""", style)

            render_sec = time.time() - t_start
            analysis = analyze_dsp(res, style)
            analysis['render_sec'] = round(render_sec, 2)
            results.append(analysis)

            tag = f"[{analysis['status']}]"
            if analysis['status'] == "OK":
                tag_colored = f"\033[92m{tag}\033[0m"
            elif analysis['status'] == "WARN":
                tag_colored = f"\033[93m{tag}\033[0m"
            else:
                tag_colored = f"\033[91m{tag}\033[0m"
                has_failures = True

            print(f"{tag_colored} ({render_sec:.2f}s render, Peak: {analysis['peak_db']} dBFS, RMS: {analysis['rms_db']} dBFS)")
            if analysis['issues']:
                for iss in analysis['issues']:
                    print(f"    ↳ \033[93m{iss}\033[0m")

        browser.close()

    httpd.shutdown()

    # Print summary table
    print("\n" + "=" * 95)
    print(f"{'STYLE':<20} | {'DUR':<5} | {'PEAK':<8} | {'RMS':<8} | {'CREST':<7} | {'BASS%':<6} | {'MID%':<6} | {'HIGH%':<6} | {'STATUS'}")
    print("-" * 95)
    for r in results:
        bass_pct = r['band_pcts']['sub'] + r['band_pcts']['bass']
        mid_pct = r['band_pcts']['low_mid'] + r['band_pcts']['mid']
        high_pct = r['band_pcts']['high'] + r['band_pcts']['air']
        print(f"{r['name']:<20} | {r['dur']:<5} | {r['peak_db']:>5} dB | {r['rms_db']:>5} dB | {r['crest_db']:>5} dB | {bass_pct:>5.1f}% | {mid_pct:>5.1f}% | {high_pct:>5.1f}% | {r['status']}")
    print("=" * 95)

    if has_failures:
        print("\n\033[91m✗ AUDIT FAILED: Some audio signals failed quality criteria.\033[0m")
        sys.exit(1)
    else:
        print("\n\033[92m✓ ALL AUDIO SIGNALS VERIFIED & NICKEL!\033[0m")
        sys.exit(0)

if __name__ == '__main__':
    run_tests()
