/**
 * LE LABO HOLIDAY POP-UP 2026 — APPLICATION STATE & INTERACTION CONTROLLER
 */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    RESULT: 'lelabo_xmas_2026_result_v1',
    REDEEMED: 'lelabo_xmas_2026_redeemed_v1'
  };

  const state = {
    currentQuestionIndex: 0,
    answers: [], // array of { questionId, persona, weight }
    userName: 'GUEST',
    personaId: null,
    isTransitioning: false
  };

  // DOM References
  const screens = {
    landing: document.getElementById('screen-landing'),
    quiz: document.getElementById('screen-quiz'),
    name: document.getElementById('screen-name'),
    loading: document.getElementById('screen-loading'),
    result: document.getElementById('screen-result')
  };

  const els = {
    btnStartQuiz: document.getElementById('btn-start-quiz'),
    btnPrevQuestion: document.getElementById('btn-prev-question'),
    quizStepLabel: document.getElementById('quiz-step-label'),
    quizProgressFill: document.getElementById('quiz-progress-fill'),
    quizProgressBar: document.querySelector('.lab-progress'),
    quizTag: document.getElementById('quiz-tag'),
    quizQuestion: document.getElementById('quiz-question'),
    quizOptions: document.getElementById('quiz-options'),

    nameForm: document.getElementById('name-form'),
    inputUserName: document.getElementById('input-user-name'),
    btnSkipName: document.getElementById('btn-skip-name'),
    loadingStatus: document.getElementById('loading-status'),

    // Result fields
    resultNumber: document.getElementById('result-number'),
    resultPersonaEn: document.getElementById('result-persona-en'),
    resultPersonaZh: document.getElementById('result-persona-zh'),
    resultIllustration: document.getElementById('result-illustration'),
    resultUserName: document.getElementById('result-user-name'),
    resultKeywords: document.getElementById('result-keywords'),
    resultCommentary: document.getElementById('result-commentary'),
    resultPrimaryName: document.getElementById('result-primary-name'),
    resultPrimaryNotes: document.getElementById('result-primary-notes'),
    resultPrimaryDesc: document.getElementById('result-primary-desc'),
    resultSecondaryName: document.getElementById('result-secondary-name'),
    resultSecondaryNotes: document.getElementById('result-secondary-notes'),
    resultSecondaryDesc: document.getElementById('result-secondary-desc'),
    guideStep1: document.getElementById('guide-step-1'),
    guideStep3: document.getElementById('guide-step-3'),

    // Actions & Staff Lock
    btnGenerateCard: document.getElementById('btn-generate-card'),
    btnCopyHashtags: document.getElementById('btn-copy-hashtags'),
    btnCopyHashtagsModal: document.getElementById('btn-copy-hashtags-modal'),
    btnRetakeQuiz: document.getElementById('btn-retake-quiz'),
    btnOpenRedeem: document.getElementById('btn-open-redeem'),
    btnConfirmRedeem: document.getElementById('btn-confirm-redeem'),
    confirmPouchName: document.getElementById('confirm-pouch-name'),
    redeemAvailableBox: document.getElementById('redeem-available-box'),
    redeemStampedBox: document.getElementById('redeem-stamped-box'),
    redeemTimestamp: document.getElementById('redeem-timestamp'),

    // Modals & Rules
    btnToggleBgm: document.getElementById('btn-toggle-bgm'),
    bgmLabel: document.getElementById('bgm-label'),
    btnOpenRules: document.getElementById('btn-open-rules'),
    rulesDates: document.getElementById('rules-dates'),
    rulesLocation: document.getElementById('rules-location'),
    rulesHours: document.getElementById('rules-hours'),
    storyPreviewImg: document.getElementById('story-preview-img'),
    btnDownloadCard: document.getElementById('btn-download-card'),
    toast: document.getElementById('toast')
  };

  /* --------------------------------------------------------------------------
     INITIALIZATION
  -------------------------------------------------------------------------- */
  function init() {
    populateRulesMeta();
    bindEvents();
    restoreSessionIfAvailable();
  }

  function populateRulesMeta() {
    els.rulesDates.textContent = window.CAMPAIGN_CONFIG.dates;
    els.rulesLocation.textContent = window.CAMPAIGN_CONFIG.location;
    els.rulesHours.textContent = window.CAMPAIGN_CONFIG.hours;
  }

  function bindEvents() {
    if (window.HolidayAudio) {
      window.HolidayAudio.onStateChange(syncBgmButtonUI);
      els.btnToggleBgm.addEventListener('click', function () {
        window.HolidayAudio.toggle();
      });
    }

    els.btnStartQuiz.addEventListener('click', function () {
      if (window.HolidayAudio) {
        window.HolidayAudio.startOnFirstInteraction();
      }
      startQuiz();
    });
    els.btnPrevQuestion.addEventListener('click', handlePrevQuestion);

    els.nameForm.addEventListener('submit', function (e) {
      e.preventDefault();
      finalizeNameAndCompound(els.inputUserName.value);
    });

    els.btnSkipName.addEventListener('click', function () {
      finalizeNameAndCompound('');
    });

    els.btnRetakeQuiz.addEventListener('click', retakeQuiz);
    els.btnCopyHashtags.addEventListener('click', copyHashtags);
    els.btnCopyHashtagsModal.addEventListener('click', copyHashtags);
    els.btnGenerateCard.addEventListener('click', openStoryCardPreview);

    // Rules & Modals
    els.btnOpenRules.addEventListener('click', function () {
      openModal('modal-rules');
    });

    els.btnOpenRedeem.addEventListener('click', function () {
      const persona = window.PERSONAS[state.personaId];
      els.confirmPouchName.textContent = persona
        ? `NO. ${persona.number} ${persona.enTitle} 專屬香包`
        : '專屬香包';
      openModal('modal-redeem');
    });

    els.btnConfirmRedeem.addEventListener('click', confirmStaffRedemption);

    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        closeModal(btn.getAttribute('data-close-modal'));
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach(function (backdrop) {
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) {
          closeModal(backdrop.id);
        }
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop:not([hidden])').forEach(function (m) {
          closeModal(m.id);
        });
      }
    });
  }

  /* --------------------------------------------------------------------------
     NAVIGATION & PERSISTENCE
  -------------------------------------------------------------------------- */
  function showScreen(key) {
    Object.keys(screens).forEach(function (k) {
      screens[k].classList.toggle('is-active', k === key);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function restoreSessionIfAvailable() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.RESULT);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved && saved.personaId && window.PERSONAS[saved.personaId]) {
          state.personaId = saved.personaId;
          state.userName = saved.userName || 'GUEST';
          renderResult();
          showScreen('result');
        }
      }
    } catch (err) {
      // Ignore storage errors in private browsing modes
    }
  }

  /* --------------------------------------------------------------------------
     QUIZ LOGIC & WEIGHTED SCORING
  -------------------------------------------------------------------------- */
  function startQuiz() {
    state.currentQuestionIndex = 0;
    state.answers = [];
    state.isTransitioning = false;
    renderQuestion();
    showScreen('quiz');
  }

  function retakeQuiz() {
    try {
      localStorage.removeItem(STORAGE_KEYS.RESULT);
    } catch (err) {
      // Ignore
    }
    els.inputUserName.value = '';
    startQuiz();
  }

  function renderQuestion() {
    const questions = window.QUESTIONS;
    const idx = state.currentQuestionIndex;
    const q = questions[idx];
    const total = questions.length;

    els.quizStepLabel.textContent = String(idx + 1).padStart(2, '0');
    const pct = ((idx + 1) / total) * 100;
    els.quizProgressFill.style.width = `${pct}%`;
    els.quizProgressBar.setAttribute('aria-valuenow', String(idx + 1));

    els.btnPrevQuestion.textContent = idx === 0 ? '← 回首頁' : '← 上一題';
    els.quizTag.textContent = q.tag;
    els.quizQuestion.textContent = q.text;

    const existingChoice = state.answers[idx] ? state.answers[idx].persona : null;
    els.quizOptions.innerHTML = '';

    q.options.forEach(function (opt) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn' + (existingChoice === opt.persona ? ' is-selected' : '');
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', existingChoice === opt.persona ? 'true' : 'false');

      btn.innerHTML = `
        <span class="option-letter">${opt.letter}</span>
        <span class="option-text">${opt.text}</span>
      `;

      btn.addEventListener('click', function () {
        handleSelectOption(btn, opt, q);
      });

      els.quizOptions.appendChild(btn);
    });
  }

  function handleSelectOption(clickedBtn, opt, q) {
    if (state.isTransitioning) return;
    state.isTransitioning = true;

    els.quizOptions.querySelectorAll('.option-btn').forEach(function (b) {
      b.classList.remove('is-selected');
      b.setAttribute('aria-checked', 'false');
    });
    clickedBtn.classList.add('is-selected');
    clickedBtn.setAttribute('aria-checked', 'true');

    state.answers[state.currentQuestionIndex] = {
      questionId: q.id,
      persona: opt.persona,
      weight: q.weight
    };

    setTimeout(function () {
      state.isTransitioning = false;
      if (state.currentQuestionIndex < window.QUESTIONS.length - 1) {
        state.currentQuestionIndex += 1;
        renderQuestion();
      } else {
        showScreen('name');
        setTimeout(function () {
          els.inputUserName.focus();
        }, 250);
      }
    }, 220);
  }

  function handlePrevQuestion() {
    if (state.isTransitioning) return;
    if (state.currentQuestionIndex === 0) {
      showScreen('landing');
    } else {
      state.currentQuestionIndex -= 1;
      renderQuestion();
    }
  }

  function calculatePersona() {
    const scores = { '01': 0, '02': 0, '03': 0, '04': 0 };
    state.answers.forEach(function (ans) {
      if (ans && scores[ans.persona] !== undefined) {
        scores[ans.persona] += ans.weight;
      }
    });

    const maxScore = Math.max(scores['01'], scores['02'], scores['03'], scores['04']);
    const tied = Object.keys(scores).filter(function (id) {
      return scores[id] === maxScore;
    });

    if (tied.length === 1) {
      return tied[0];
    }

    // Deterministic tie-breaker: Q3 (texture preference), then Q5 (scent presence)
    const q3Choice = state.answers[2] ? state.answers[2].persona : null;
    if (q3Choice && tied.includes(q3Choice)) {
      return q3Choice;
    }
    const q5Choice = state.answers[4] ? state.answers[4].persona : null;
    if (q5Choice && tied.includes(q5Choice)) {
      return q5Choice;
    }

    return tied[0];
  }

  /* --------------------------------------------------------------------------
     NAME INPUT & COMPOUNDING TRANSITION
  -------------------------------------------------------------------------- */
  function finalizeNameAndCompound(rawName) {
    const cleaned = (rawName || '').trim().toUpperCase().slice(0, 18);
    state.userName = cleaned || 'GUEST';
    state.personaId = calculatePersona();

    try {
      localStorage.setItem(
        STORAGE_KEYS.RESULT,
        JSON.stringify({
          personaId: state.personaId,
          userName: state.userName,
          completedAt: new Date().toISOString()
        })
      );
    } catch (err) {
      // Ignore storage errors
    }

    runCompoundingSequence(function () {
      renderResult();
      showScreen('result');
    });
  }

  function runCompoundingSequence(onDone) {
    showScreen('loading');
    const statuses = [
      'ANALYZING SENSORY NOTES...',
      'COMPOUNDING FORMULA...',
      'PRINTING HOLIDAY LABEL...'
    ];
    let step = 0;
    els.loadingStatus.textContent = statuses[0];

    const timer = setInterval(function () {
      step += 1;
      if (step < statuses.length) {
        els.loadingStatus.textContent = statuses[step];
      } else {
        clearInterval(timer);
        onDone();
      }
    }, 520);
  }

  /* --------------------------------------------------------------------------
     RESULT RENDERING & STAFF REDEMPTION LOCK
  -------------------------------------------------------------------------- */
  function renderResult() {
    const persona = window.PERSONAS[state.personaId];
    if (!persona) return;

    els.resultNumber.textContent = persona.number;
    els.resultPersonaEn.textContent = persona.enTitle;
    els.resultPersonaZh.textContent = persona.zhTitle;
    els.resultIllustration.innerHTML = persona.svgMarkup;
    els.resultUserName.textContent = state.userName;

    els.resultKeywords.innerHTML = persona.keywords
      .map(function (kw) {
        return `<span class="keyword-pill">#${kw}</span>`;
      })
      .join('');

    els.resultCommentary.textContent = persona.commentary;

    els.resultPrimaryName.textContent = persona.primary.name;
    els.resultPrimaryNotes.textContent = persona.primary.notes;
    els.resultPrimaryDesc.textContent = persona.primary.desc;

    els.resultSecondaryName.textContent = persona.secondary.name;
    els.resultSecondaryNotes.textContent = persona.secondary.notes;
    els.resultSecondaryDesc.textContent = persona.secondary.desc;

    els.guideStep1.textContent = `出示本畫面，向店員兌換你的【NO. ${persona.number} ${persona.enTitle} 專屬香包】。`;
    els.guideStep3.textContent = `請店員帶你試聞 ${persona.primary.name} 與 ${persona.secondary.name}，拍照打卡再抽 50ml 全新香水、小香或護手霜！`;

    syncRedemptionUI();
  }

  function getRedemptionRecord() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.REDEEMED);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  }

  function syncRedemptionUI() {
    const record = getRedemptionRecord();
    if (record && record.redeemed) {
      els.redeemAvailableBox.hidden = true;
      els.redeemStampedBox.hidden = false;
      els.redeemTimestamp.textContent = `VERIFIED AT ${record.displayTime || ''}`;
    } else {
      els.redeemAvailableBox.hidden = false;
      els.redeemStampedBox.hidden = true;
    }
  }

  function confirmStaffRedemption() {
    const now = new Date();
    const pad = function (n) {
      return String(n).padStart(2, '0');
    };
    const displayTime = `${now.getFullYear()}/${pad(now.getMonth() + 1)}/${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

    try {
      localStorage.setItem(
        STORAGE_KEYS.REDEEMED,
        JSON.stringify({
          redeemed: true,
          personaId: state.personaId,
          displayTime: displayTime
        })
      );
    } catch (err) {
      // Ignore
    }

    closeModal('modal-redeem');
    syncRedemptionUI();
    showToast('已核銷發放專屬香包');
  }

  /* --------------------------------------------------------------------------
     SHARE ACTIONS: STORY CARD & HASHTAGS
  -------------------------------------------------------------------------- */
  async function openStoryCardPreview() {
    const persona = window.PERSONAS[state.personaId];
    if (!persona || !window.CardGenerator) return;

    const originalText = els.btnGenerateCard.textContent;
    els.btnGenerateCard.disabled = true;
    els.btnGenerateCard.textContent = '正在印製處方籤圖卡...';

    try {
      const dataUrl = await window.CardGenerator.generate(persona, state.userName);
      els.storyPreviewImg.src = dataUrl;
      els.btnDownloadCard.href = dataUrl;
      els.btnDownloadCard.download = `le-labo-no${persona.number}-${state.userName.toLowerCase()}.png`;
      openModal('modal-story-card');
    } catch (err) {
      showToast('圖卡生成失敗，請稍後再試');
    } finally {
      els.btnGenerateCard.disabled = false;
      els.btnGenerateCard.textContent = originalText;
    }
  }

  function copyHashtags() {
    const text = window.CAMPAIGN_CONFIG.hashtags;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(function () {
          showToast('已複製 3 組活動 Hashtag');
        })
        .catch(function () {
          fallbackCopy(text);
        });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('已複製 3 組活動 Hashtag');
    } catch (err) {
      showToast('請手動複製標籤：' + text);
    }
    document.body.removeChild(ta);
  }

  /* --------------------------------------------------------------------------
     MODALS & TOAST
  -------------------------------------------------------------------------- */
  function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
    }
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
      modal.hidden = true;
      document.body.style.overflow = '';
    }
  }

  function syncBgmButtonUI(playing) {
    if (!els.btnToggleBgm || !els.bgmLabel) return;
    els.btnToggleBgm.classList.toggle('is-playing', playing);
    els.btnToggleBgm.setAttribute('aria-pressed', playing ? 'true' : 'false');
    els.bgmLabel.textContent = playing ? 'SOUND ON' : 'SOUND OFF';
  }

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      els.toast.hidden = true;
    }, 2400);
  }

  init();
})();
