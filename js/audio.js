/**
 * LE LABO HOLIDAY POP-UP 2026 — WARM FELT-PIANO CHRISTMAS AUDIO ENGINE
 * 1. 若 CAMPAIGN_CONFIG.bgm.customAudioUrl 有填入音檔路徑（如 'audio/christmas-bgm.mp3'），將優先播放該音檔。
 * 2. 預設（留空）使用 Web Audio API 模擬「溫暖毛氈鋼琴 (Felt Piano)」演奏〈平安夜 Silent Night〉：
 *    包含琴槌敲擊動態濾波、雙弦微調音準共振，以及右手旋律搭配左手 6/8 拍柔和分解和弦伴奏。
 */

window.HolidayAudio = (function () {
  'use strict';

  let audioCtx = null;
  let masterGain = null;
  let roomFilter = null;

  let customAudioEl = null;
  let isPlaying = false;
  let userMutedManually = false;
  let wasPlayingBeforeHide = false;
  let stepTimer = null;
  let stepIndex = 0;

  // 音高對照表 (Hz)
  const N = {
    F2: 87.31, G2: 98.00,
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99
  };

  // 6/8 拍鋼琴編曲（每小節 6 個八分音符，每個八分音符約 450ms，約 66 BPM）
  const EIGHTH_MS = 450;

  // 每個元素為一小節：[右手旋律清單, 左手 6 個八分音符分解和弦]
  // 右手項目：{ beat: 0~5, note: N.xx, len: 拍數, vel?: 力度 }
  const SCORE_BARS = [
    // Bar 1-2: Silent night, holy night
    { rh: [{ beat: 0, note: N.G4, len: 3, vel: 0.48 }, { beat: 3, note: N.A4, len: 1, vel: 0.42 }, { beat: 4, note: N.G4, len: 2, vel: 0.44 }], lh: [N.C3, N.G3, N.E4, N.C4, N.G3, N.E4] },
    { rh: [{ beat: 0, note: N.E4, len: 6, vel: 0.45 }], lh: [N.C3, N.G3, N.C4, N.E4, N.C4, N.G3] },

    // Bar 3-4: Silent night, holy night (repeat)
    { rh: [{ beat: 0, note: N.G4, len: 3, vel: 0.48 }, { beat: 3, note: N.A4, len: 1, vel: 0.42 }, { beat: 4, note: N.G4, len: 2, vel: 0.44 }], lh: [N.C3, N.G3, N.E4, N.C4, N.G3, N.E4] },
    { rh: [{ beat: 0, note: N.E4, len: 6, vel: 0.45 }], lh: [N.C3, N.G3, N.C4, N.E4, N.C4, N.G3] },

    // Bar 5-6: All is calm, all is bright
    { rh: [{ beat: 0, note: N.D5, len: 4, vel: 0.50 }, { beat: 4, note: N.D5, len: 2, vel: 0.45 }], lh: [N.G2, N.D3, N.B3, N.F4, N.B3, N.D3] },
    { rh: [{ beat: 0, note: N.B4, len: 6, vel: 0.46 }], lh: [N.G2, N.D3, N.B3, N.D4, N.B3, N.D3] },

    // Bar 7-8: Round yon virgin...
    { rh: [{ beat: 0, note: N.C5, len: 4, vel: 0.50 }, { beat: 4, note: N.C5, len: 2, vel: 0.45 }], lh: [N.C3, N.G3, N.E4, N.G4, N.E4, N.G3] },
    { rh: [{ beat: 0, note: N.G4, len: 6, vel: 0.44 }], lh: [N.C3, N.G3, N.C4, N.E4, N.C4, N.G3] },

    // Bar 9-12: Mother and child
    { rh: [{ beat: 0, note: N.A4, len: 4, vel: 0.48 }, { beat: 4, note: N.A4, len: 2, vel: 0.44 }], lh: [N.F2, N.C3, N.A3, N.E4, N.A3, N.C3] },
    { rh: [{ beat: 0, note: N.C5, len: 3, vel: 0.50 }, { beat: 3, note: N.B4, len: 1, vel: 0.44 }, { beat: 4, note: N.A4, len: 2, vel: 0.45 }], lh: [N.F2, N.C3, N.A3, N.C4, N.A3, N.C3] },
    { rh: [{ beat: 0, note: N.G4, len: 3, vel: 0.48 }, { beat: 3, note: N.A4, len: 1, vel: 0.42 }, { beat: 4, note: N.G4, len: 2, vel: 0.44 }], lh: [N.C3, N.G3, N.E4, N.G4, N.E4, N.G3] },
    { rh: [{ beat: 0, note: N.E4, len: 6, vel: 0.44 }], lh: [N.C3, N.G3, N.C4, N.E4, N.C4, N.G3] },

    // Bar 13-16: Holy infant so tender and mild
    { rh: [{ beat: 0, note: N.A4, len: 4, vel: 0.48 }, { beat: 4, note: N.A4, len: 2, vel: 0.44 }], lh: [N.F2, N.C3, N.A3, N.E4, N.A3, N.C3] },
    { rh: [{ beat: 0, note: N.C5, len: 3, vel: 0.50 }, { beat: 3, note: N.B4, len: 1, vel: 0.44 }, { beat: 4, note: N.A4, len: 2, vel: 0.45 }], lh: [N.F2, N.C3, N.A3, N.C4, N.A3, N.C3] },
    { rh: [{ beat: 0, note: N.G4, len: 3, vel: 0.48 }, { beat: 3, note: N.A4, len: 1, vel: 0.42 }, { beat: 4, note: N.G4, len: 2, vel: 0.44 }], lh: [N.C3, N.G3, N.E4, N.G4, N.E4, N.G3] },
    { rh: [{ beat: 0, note: N.E4, len: 6, vel: 0.44 }], lh: [N.C3, N.G3, N.C4, N.E4, N.C4, N.G3] },

    // Bar 17-20: Sleep in heavenly peace
    { rh: [{ beat: 0, note: N.D5, len: 4, vel: 0.50 }, { beat: 4, note: N.D5, len: 2, vel: 0.45 }], lh: [N.G2, N.D3, N.B3, N.F4, N.B3, N.D3] },
    { rh: [{ beat: 0, note: N.F5, len: 3, vel: 0.52 }, { beat: 3, note: N.D5, len: 1, vel: 0.45 }, { beat: 4, note: N.B4, len: 2, vel: 0.45 }], lh: [N.G2, N.D3, N.B3, N.D4, N.B3, N.D3] },
    { rh: [{ beat: 0, note: N.C5, len: 6, vel: 0.50 }], lh: [N.C3, N.G3, N.E4, N.G3, N.C4, N.E4] },
    { rh: [{ beat: 0, note: N.E5, len: 6, vel: 0.48 }], lh: [N.C3, N.G3, N.E4, N.G4, N.E4, N.G3] },

    // Bar 21-24: Sleep in heavenly peace (resolve + breath)
    { rh: [{ beat: 0, note: N.C5, len: 3, vel: 0.48 }, { beat: 3, note: N.G4, len: 1, vel: 0.42 }, { beat: 4, note: N.E4, len: 2, vel: 0.42 }], lh: [N.G2, N.C3, N.G3, N.C4, N.G3, N.C3] },
    { rh: [{ beat: 0, note: N.G4, len: 3, vel: 0.46 }, { beat: 3, note: N.F4, len: 1, vel: 0.42 }, { beat: 4, note: N.D4, len: 2, vel: 0.42 }], lh: [N.G2, N.D3, N.B3, N.F4, N.D4, N.B3] },
    { rh: [{ beat: 0, note: N.C4, len: 7, vel: 0.46 }], lh: [N.C3, N.G3, N.D4, N.E4, N.G4, null] },
    { rh: [], lh: [null, null, null, null, null, null] }
  ];

  // 將小節攤平為 144 個八分音符步進事件，確保時間軸精準流暢
  const TIMELINE = [];
  SCORE_BARS.forEach(function (bar) {
    for (let b = 0; b < 6; b += 1) {
      const rhHits = bar.rh.filter(function (item) {
        return item.beat === b;
      });
      TIMELINE.push({
        rh: rhHits,
        lh: bar.lh[b] || null
      });
    }
  });

  let uiChangeCallback = null;

  function getConfig() {
    const cfg = (window.CAMPAIGN_CONFIG && window.CAMPAIGN_CONFIG.bgm) || {};
    return {
      enabledByDefaultOnStart: cfg.enabledByDefaultOnStart !== false,
      customAudioUrl: (cfg.customAudioUrl || '').trim(),
      volume: typeof cfg.volume === 'number' ? cfg.volume : 0.68
    };
  }

  function onStateChange(cb) {
    uiChangeCallback = cb;
  }

  function notifyUI() {
    if (typeof uiChangeCallback === 'function') {
      uiChangeCallback(isPlaying);
    }
  }

  /* --------------------------------------------------------------------------
     CUSTOM MP3 MODE (if customAudioUrl is set)
  -------------------------------------------------------------------------- */
  function startCustomAudio(url, targetVol) {
    if (!customAudioEl) {
      customAudioEl = new Audio(url);
      customAudioEl.loop = true;
      customAudioEl.preload = 'auto';
      customAudioEl.addEventListener('error', function () {
        customAudioEl = null;
        if (isPlaying) {
          startPianoSynth();
        }
      });
    }

    customAudioEl.volume = 0;
    const playPromise = customAudioEl.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(function () {
          isPlaying = true;
          fadeHtmlAudio(customAudioEl, targetVol, 1000);
          notifyUI();
        })
        .catch(function () {
          isPlaying = false;
          notifyUI();
        });
    }
  }

  function stopCustomAudio() {
    if (!customAudioEl) return;
    fadeHtmlAudio(customAudioEl, 0, 400, function () {
      if (customAudioEl && !isPlaying) {
        customAudioEl.pause();
      }
    });
  }

  function fadeHtmlAudio(el, toVol, durationMs, onDone) {
    const fromVol = el.volume;
    const steps = 20;
    const interval = durationMs / steps;
    let current = 0;
    const timer = setInterval(function () {
      current += 1;
      const ratio = current / steps;
      el.volume = Math.max(0, Math.min(1, fromVol + (toVol - fromVol) * ratio));
      if (current >= steps) {
        clearInterval(timer);
        if (onDone) onDone();
      }
    }, interval);
  }

  /* --------------------------------------------------------------------------
     WARM ACOUSTIC / FELT PIANO SYNTHESIS
  -------------------------------------------------------------------------- */
  function ensureAudioContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!audioCtx) {
      audioCtx = new AudioCtx();

      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.0001;

      // Subtle warm wooden room ambiance (short piano pedal hall reflection)
      roomFilter = audioCtx.createBiquadFilter();
      roomFilter.type = 'lowpass';
      roomFilter.frequency.value = 2800;
      roomFilter.Q.value = 0.4;

      const reverbDelay1 = audioCtx.createDelay(1.0);
      reverbDelay1.delayTime.value = 0.14;

      const reverbDelay2 = audioCtx.createDelay(1.0);
      reverbDelay2.delayTime.value = 0.27;

      const reverbGain = audioCtx.createGain();
      reverbGain.gain.value = 0.18;

      const reverbFilter = audioCtx.createBiquadFilter();
      reverbFilter.type = 'lowpass';
      reverbFilter.frequency.value = 950;

      roomFilter.connect(masterGain);
      roomFilter.connect(reverbDelay1);
      roomFilter.connect(reverbDelay2);
      reverbDelay1.connect(reverbFilter);
      reverbDelay2.connect(reverbFilter);
      reverbFilter.connect(reverbGain);
      reverbGain.connect(masterGain);

      masterGain.connect(audioCtx.destination);
    }

    return audioCtx;
  }

  function playPianoKey(freq, velocity, sustainSec) {
    if (!audioCtx || !roomFilter || !freq) return;
    const now = audioCtx.currentTime;

    // 1. Multi-string piano chorus (two slightly detuned oscillators + warm fundamental)
    const oscFund = audioCtx.createOscillator();
    const oscStringA = audioCtx.createOscillator();
    const oscStringB = audioCtx.createOscillator();

    oscFund.type = 'triangle';
    oscFund.frequency.setValueAtTime(freq, now);

    oscStringA.type = 'sawtooth';
    oscStringA.frequency.setValueAtTime(freq, now);
    oscStringA.detune.setValueAtTime(-2.2, now);

    oscStringB.type = 'triangle';
    oscStringB.frequency.setValueAtTime(freq, now);
    oscStringB.detune.setValueAtTime(2.2, now);

    const mixFund = audioCtx.createGain();
    mixFund.gain.value = 0.55;

    const mixStringA = audioCtx.createGain();
    mixStringA.gain.value = 0.24;

    const mixStringB = audioCtx.createGain();
    mixStringB.gain.value = 0.35;

    // 2. Dynamic Hammer-to-String Lowpass Filter (bright on strike, warms as it rings)
    const keyFilter = audioCtx.createBiquadFilter();
    keyFilter.type = 'lowpass';
    keyFilter.Q.value = 0.7;
    const strikeCutoff = Math.min(3400, freq * 5.2);
    const tailCutoff = Math.max(380, freq * 1.35);
    keyFilter.frequency.setValueAtTime(strikeCutoff, now);
    keyFilter.frequency.exponentialRampToValueAtTime(tailCutoff, now + 0.65);

    // 3. Natural Piano Two-Stage Amplitude Envelope (7ms hammer attack -> initial settle -> ring out)
    const keyGain = audioCtx.createGain();
    const totalLen = Math.max(1.2, sustainSec);
    keyGain.gain.setValueAtTime(0.0001, now);
    keyGain.gain.linearRampToValueAtTime(velocity, now + 0.007);
    keyGain.gain.exponentialRampToValueAtTime(velocity * 0.45, now + 0.19);
    keyGain.gain.exponentialRampToValueAtTime(0.0001, now + totalLen);

    oscFund.connect(mixFund);
    oscStringA.connect(mixStringA);
    oscStringB.connect(mixStringB);

    mixFund.connect(keyFilter);
    mixStringA.connect(keyFilter);
    mixStringB.connect(keyFilter);

    keyFilter.connect(keyGain);
    keyGain.connect(roomFilter);

    oscFund.start(now);
    oscStringA.start(now);
    oscStringB.start(now);

    const stopAt = now + totalLen + 0.06;
    oscFund.stop(stopAt);
    oscStringA.stop(stopAt);
    oscStringB.stop(stopAt);
  }

  function scheduleNextStep() {
    if (!isPlaying) return;

    const step = TIMELINE[stepIndex];

    // Left-hand gentle piano accompaniment
    if (step.lh) {
      playPianoKey(step.lh, 0.21, 1.9);
    }

    // Right-hand singing melody
    if (step.rh && step.rh.length) {
      step.rh.forEach(function (hit) {
        const sustain = Math.max(1.4, (hit.len * EIGHTH_MS) / 1000 * 1.35);
        playPianoKey(hit.note, hit.vel || 0.46, sustain);
      });
    }

    stepIndex = (stepIndex + 1) % TIMELINE.length;
    stepTimer = setTimeout(scheduleNextStep, EIGHTH_MS);
  }

  function beginSynthPlayback(ctx) {
    if (!isPlaying) return;
    const cfg = getConfig();
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.001, masterGain.gain.value), now);
    masterGain.gain.linearRampToValueAtTime(cfg.volume, now + 0.45);

    if (stepTimer) clearTimeout(stepTimer);
    scheduleNextStep();
  }

  function startPianoSynth() {
    let ctx = null;
    try {
      ctx = ensureAudioContext();
    } catch (err) {
      isPlaying = false;
      notifyUI();
      return;
    }

    if (!ctx) {
      isPlaying = false;
      notifyUI();
      return;
    }

    isPlaying = true;
    notifyUI();

    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(function () {
          beginSynthPlayback(ctx);
        })
        .catch(function () {
          isPlaying = false;
          notifyUI();
        });
    } else {
      beginSynthPlayback(ctx);
    }
  }

  function stopPianoSynth() {
    if (stepTimer) {
      clearTimeout(stepTimer);
      stepTimer = null;
    }
    if (audioCtx && masterGain) {
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.4);
    }
  }

  /* --------------------------------------------------------------------------
     PUBLIC CONTROLS & LIFECYCLE
  -------------------------------------------------------------------------- */
  function play() {
    if (isPlaying) return;
    const cfg = getConfig();
    if (cfg.customAudioUrl) {
      startCustomAudio(cfg.customAudioUrl, cfg.volume);
    } else {
      startPianoSynth();
    }
  }

  function pause() {
    if (!isPlaying) return;
    isPlaying = false;
    stopCustomAudio();
    stopPianoSynth();
    notifyUI();
  }

  function toggle() {
    if (isPlaying) {
      userMutedManually = true;
      pause();
    } else {
      userMutedManually = false;
      play();
    }
    return isPlaying;
  }

  function startOnFirstInteraction() {
    const cfg = getConfig();
    if (cfg.enabledByDefaultOnStart && !userMutedManually && !isPlaying) {
      play();
    }
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      wasPlayingBeforeHide = isPlaying;
      if (isPlaying) {
        pause();
      }
    } else if (wasPlayingBeforeHide && !userMutedManually) {
      wasPlayingBeforeHide = false;
      play();
    }
  });

  return {
    play: play,
    pause: pause,
    toggle: toggle,
    startOnFirstInteraction: startOnFirstInteraction,
    onStateChange: onStateChange,
    isPlaying: function () {
      return isPlaying;
    }
  };
})();
