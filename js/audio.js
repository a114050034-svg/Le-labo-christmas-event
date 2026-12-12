/**
 * LE LABO HOLIDAY POP-UP 2026 — AMBIENT CHRISTMAS AUDIO ENGINE
 * 1. 若 CAMPAIGN_CONFIG.bgm.customAudioUrl 有填入音檔路徑（如 'audio/christmas.mp3'），將優先播放該音檔。
 * 2. 預設（留空）使用 Web Audio API 即時合成低通柔音「平安夜 (Silent Night)」暖系鋼琴與環境弦墊，
 *    零版權風險、免外部載入、符合手機瀏覽器互動規範，並支援切換分頁自動暫停。
 */

window.HolidayAudio = (function () {
  'use strict';

  let audioCtx = null;
  let masterGain = null;
  let delayNode = null;
  let delayFeedback = null;
  let warmFilter = null;

  let customAudioEl = null;
  let isPlaying = false;
  let userMutedManually = false;
  let wasPlayingBeforeHide = false;
  let stepTimer = null;
  let noteIndex = 0;

  // 平安夜 (Silent Night) — 6/8 搖籃曲柔音編曲 (C Major, ~63 BPM, 單位為 1 八分音符 ≈ 475ms)
  // 每個事件: [旋律頻率(Hz)或null, 持續拍數(eighths), 和弦根音/墊音陣列(可選)]
  const EIGHTH_MS = 475;
  const MELODY_SCORE = [
    // "Silent night, holy night"
    { freq: 392.00, beats: 3, chord: [130.81, 196.00, 261.63, 329.63] }, // G4 (Cadd/C)
    { freq: 440.00, beats: 1 }, // A4
    { freq: 392.00, beats: 2 }, // G4
    { freq: 329.63, beats: 6 }, // E4

    { freq: 392.00, beats: 3, chord: [130.81, 196.00, 261.63, 329.63] }, // G4
    { freq: 440.00, beats: 1 }, // A4
    { freq: 392.00, beats: 2 }, // G4
    { freq: 329.63, beats: 6 }, // E4

    // "All is calm, all is bright"
    { freq: 587.33, beats: 4, chord: [196.00, 246.94, 293.66, 349.23] }, // D5 (G7)
    { freq: 587.33, beats: 2 }, // D5
    { freq: 493.88, beats: 6 }, // B4

    { freq: 523.25, beats: 4, chord: [130.81, 196.00, 261.63, 329.63] }, // C5 (C)
    { freq: 523.25, beats: 2 }, // C5
    { freq: 392.00, beats: 6 }, // G4

    // "Round yon virgin, mother and child"
    { freq: 440.00, beats: 4, chord: [174.61, 220.00, 261.63, 329.63] }, // A4 (Fmaj7)
    { freq: 440.00, beats: 2 }, // A4
    { freq: 523.25, beats: 3 }, // C5
    { freq: 493.88, beats: 1 }, // B4
    { freq: 440.00, beats: 2 }, // A4
    { freq: 392.00, beats: 3, chord: [130.81, 196.00, 261.63, 329.63] }, // G4 (C)
    { freq: 440.00, beats: 1 }, // A4
    { freq: 392.00, beats: 2 }, // G4
    { freq: 329.63, beats: 6 }, // E4

    // "Holy infant so tender and mild"
    { freq: 440.00, beats: 4, chord: [174.61, 220.00, 261.63, 329.63] }, // A4 (Fmaj7)
    { freq: 440.00, beats: 2 }, // A4
    { freq: 523.25, beats: 3 }, // C5
    { freq: 493.88, beats: 1 }, // B4
    { freq: 440.00, beats: 2 }, // A4
    { freq: 392.00, beats: 3, chord: [130.81, 196.00, 261.63, 329.63] }, // G4 (C)
    { freq: 440.00, beats: 1 }, // A4
    { freq: 392.00, beats: 2 }, // G4
    { freq: 329.63, beats: 6 }, // E4

    // "Sleep in heavenly peace"
    { freq: 587.33, beats: 4, chord: [196.00, 246.94, 293.66, 349.23] }, // D5 (G7)
    { freq: 587.33, beats: 2 }, // D5
    { freq: 659.25, beats: 3 }, // E5
    { freq: 587.33, beats: 1 }, // D5
    { freq: 493.88, beats: 2 }, // B4
    { freq: 523.25, beats: 6, chord: [130.81, 196.00, 261.63, 329.63] }, // C5 (C)
    { freq: 659.25, beats: 6 }, // E5

    // "Sleep in heavenly peace" (ending resolve)
    { freq: 523.25, beats: 3, chord: [130.81, 196.00, 293.66, 329.63] }, // C5
    { freq: 392.00, beats: 1 }, // G4
    { freq: 329.63, beats: 2 }, // E4
    { freq: 392.00, beats: 3, chord: [196.00, 246.94, 293.66] }, // G4 (G)
    { freq: 349.23, beats: 1 }, // F4
    { freq: 293.66, beats: 2 }, // D4
    { freq: 261.63, beats: 8, chord: [130.81, 196.00, 261.63, 329.63] }, // C4 (C resolve + breath)
    { freq: null, beats: 2 } // 呼吸留白
  ];

  let uiChangeCallback = null;

  function getConfig() {
    const cfg = (window.CAMPAIGN_CONFIG && window.CAMPAIGN_CONFIG.bgm) || {};
    return {
      enabledByDefaultOnStart: cfg.enabledByDefaultOnStart !== false,
      customAudioUrl: (cfg.customAudioUrl || '').trim(),
      volume: typeof cfg.volume === 'number' ? cfg.volume : 0.35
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
        // Fallback smoothly to built-in ambient synth if MP3 fails to load
        customAudioEl = null;
        if (isPlaying) {
          startSynth();
        }
      });
    }

    customAudioEl.volume = 0;
    const playPromise = customAudioEl.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(function () {
          isPlaying = true;
          fadeHtmlAudio(customAudioEl, targetVol, 1200);
          notifyUI();
        })
        .catch(function () {
          // Blocked or failed: fallback to Web Audio or wait for next click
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
     BUILT-IN WARM FELT-PIANO / AMBIENT SYNTH MODE
  -------------------------------------------------------------------------- */
  function ensureAudioContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!audioCtx) {
      audioCtx = new AudioCtx();

      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.0001;

      warmFilter = audioCtx.createBiquadFilter();
      warmFilter.type = 'lowpass';
      warmFilter.frequency.value = 1800;
      warmFilter.Q.value = 0.5;

      // Soft ambient echo for soothing spacious warmth
      delayNode = audioCtx.createDelay(1.0);
      delayNode.delayTime.value = 0.28;

      delayFeedback = audioCtx.createGain();
      delayFeedback.gain.value = 0.22;

      const delayFilter = audioCtx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 950;

      warmFilter.connect(masterGain);
      warmFilter.connect(delayNode);
      delayNode.connect(delayFilter);
      delayFilter.connect(delayFeedback);
      delayFeedback.connect(delayNode);
      delayFilter.connect(masterGain);

      masterGain.connect(audioCtx.destination);
    }

    return audioCtx;
  }

  function playSoftNote(freq, durationSec, peakGain) {
    if (!audioCtx || !warmFilter || !freq) return;
    const now = audioCtx.currentTime;

    const oscMain = audioCtx.createOscillator();
    const oscSub = audioCtx.createOscillator();
    const noteGain = audioCtx.createGain();

    // Soft triangle + sine blend feels like a mellow felt piano / celesta
    oscMain.type = 'triangle';
    oscMain.frequency.setValueAtTime(freq, now);

    oscSub.type = 'sine';
    oscSub.frequency.setValueAtTime(freq, now);

    const subGain = audioCtx.createGain();
    subGain.gain.value = 0.45;

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(peakGain, now + 0.045);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.8, durationSec * 1.15));

    oscMain.connect(noteGain);
    oscSub.connect(subGain);
    subGain.connect(noteGain);
    noteGain.connect(warmFilter);

    oscMain.start(now);
    oscSub.start(now);
    const stopAt = now + Math.max(0.9, durationSec * 1.25);
    oscMain.stop(stopAt);
    oscSub.stop(stopAt);
  }

  function playWarmChord(freqs, durationSec) {
    if (!audioCtx || !warmFilter || !freqs || !freqs.length) return;
    const now = audioCtx.currentTime;

    freqs.forEach(function (f) {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(g);
      g.connect(warmFilter);
      osc.start(now);
      osc.stop(now + durationSec + 0.05);
    });
  }

  function scheduleNextStep() {
    if (!isPlaying) return;

    const item = MELODY_SCORE[noteIndex];
    const durationMs = item.beats * EIGHTH_MS;
    const durationSec = durationMs / 1000;

    if (item.chord) {
      playWarmChord(item.chord, durationSec * 2.1);
    }
    if (item.freq) {
      playSoftNote(item.freq, durationSec, 0.42);
    }

    noteIndex = (noteIndex + 1) % MELODY_SCORE.length;
    stepTimer = setTimeout(scheduleNextStep, durationMs);
  }

  function beginSynthPlayback(ctx) {
    if (!isPlaying) return;
    const cfg = getConfig();
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.001, masterGain.gain.value), now);
    masterGain.gain.linearRampToValueAtTime(cfg.volume, now + 0.5);

    if (stepTimer) clearTimeout(stepTimer);
    scheduleNextStep();
  }

  function startSynth() {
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

  function stopSynth() {
    if (stepTimer) {
      clearTimeout(stepTimer);
      stepTimer = null;
    }
    if (audioCtx && masterGain) {
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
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
      startSynth();
    }
  }

  function pause() {
    if (!isPlaying) return;
    isPlaying = false;
    stopCustomAudio();
    stopSynth();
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

  // Pause automatically when customer switches to IG/LINE or locks phone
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
