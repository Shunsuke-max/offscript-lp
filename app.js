(() => {
  'use strict';

  const STORAGE_KEY_DEMO = 'offscript_lp_demo_completed_v1';
  const STORAGE_KEY_TONES = 'offscript_lp_demo_tones_v1';
  const STORAGE_KEY_EMAIL = 'offscript_lp_waitlist_email_v1';

  /*
   * Firebase（Firestore）先行アクセス連携設定
   * firebaseConfig の apiKey / projectId / appId を入れると本番送信に切り替わります。
   * 未設定（空文字）のあいだはローカルのモック動作になります。
   */
  const FIREBASE_SDK_VERSION = '13.5.1';
  const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyDTXCf53-ikC8ciU2xUI3hx6kcKKUiAUfs',
    authDomain: 'offscript-jp.firebaseapp.com',
    projectId: 'offscript-jp',
    storageBucket: 'offscript-jp.firebasestorage.app',
    messagingSenderId: '987299948978',
    appId: '1:987299948978:web:e2e3fcda644e9885b35cab',
    measurementId: 'G-D3T270Y2Z9',
  };
  const FIRESTORE_DATABASE_ID = '(default)';
  // Firebase Console → App Check → reCAPTCHA Enterprise（Google Cloud Fraud Defense）のサイトキーを設定
  const APP_CHECK_SITE_KEY = '6LeEkksuAAAAAA5whBRtW9a6VUIJOcJEzOqen8r1';

  const isLiveWaitlist = Boolean(
    FIREBASE_CONFIG.apiKey.trim() &&
      FIREBASE_CONFIG.projectId.trim() &&
      FIREBASE_CONFIG.appId.trim()
  );

  let firebaseAppPromise = null;
  let firebaseClientsPromise = null;
  let analyticsClientPromise = null;

  const getFirebaseApp = async () => {
    if (!firebaseAppPromise) {
      firebaseAppPromise = (async () => {
        const { initializeApp } = await import(
          `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-app.js`
        );
        const app = initializeApp(FIREBASE_CONFIG);

        // Bot protection: initialize App Check (reCAPTCHA Enterprise) before Auth/Firestore calls when configured
        if (APP_CHECK_SITE_KEY.trim()) {
          try {
            const { initializeAppCheck, ReCaptchaEnterpriseProvider } = await import(
              `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-app-check.js`
            );
            initializeAppCheck(app, {
              provider: new ReCaptchaEnterpriseProvider(APP_CHECK_SITE_KEY.trim()),
              isTokenAutoRefreshEnabled: true,
            });
          } catch {
            // App Check init failure should not crash page UI
          }
        }
        return app;
      })();
    }
    return firebaseAppPromise;
  };

  const getAnalyticsClient = async () => {
    if (!FIREBASE_CONFIG.measurementId.trim()) return null;
    if (!analyticsClientPromise) {
      analyticsClientPromise = (async () => {
        try {
          const [app, analyticsMod] = await Promise.all([
            getFirebaseApp(),
            import(`https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-analytics.js`),
          ]);
          const supported = await analyticsMod.isSupported();
          if (!supported) return null;
          return {
            analytics: analyticsMod.getAnalytics(app),
            logEvent: analyticsMod.logEvent,
          };
        } catch {
          // Ad blockers or unsupported environments fail silently
          return null;
        }
      })();
    }
    return analyticsClientPromise;
  };

  const trackEvent = (eventName, params = {}) => {
    if (!FIREBASE_CONFIG.measurementId.trim()) return;
    getAnalyticsClient().then((client) => {
      if (!client) return;
      try {
        client.logEvent(client.analytics, eventName, params);
      } catch {
        // ignore analytics errors
      }
    });
  };

  const getFirebaseClients = async () => {
    if (!firebaseClientsPromise) {
      firebaseClientsPromise = (async () => {
        const [app, firestoreMod, authMod] = await Promise.all([
          getFirebaseApp(),
          import(`https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-firestore.js`),
          import(`https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-auth.js`),
        ]);
        const db = firestoreMod.getFirestore(app, FIRESTORE_DATABASE_ID);
        const auth = authMod.getAuth(app);
        return {
          db,
          auth,
          collection: firestoreMod.collection,
          doc: firestoreMod.doc,
          getDoc: firestoreMod.getDoc,
          setDoc: firestoreMod.setDoc,
          updateDoc: firestoreMod.updateDoc,
          addDoc: firestoreMod.addDoc,
          serverTimestamp: firestoreMod.serverTimestamp,
          GoogleAuthProvider: authMod.GoogleAuthProvider,
          signInWithPopup: authMod.signInWithPopup,
          signOut: authMod.signOut,
        };
      })();
    }
    return firebaseClientsPromise;
  };

  // Trigger page_view automatically once measurementId is configured
  if (FIREBASE_CONFIG.measurementId.trim()) {
    getAnalyticsClient();
  }

  /* -----------------------------
   * 1. Hero Card Swap
   * ----------------------------- */
  const heroExamples = [
    {
      vibe: 'VIBE: CHILL ✦',
      audio: 'audio/tired-casual.mp3',
      beforeEn: '“I am very tired today.”',
      beforeSub: 'ちゃんと通じる表現。別のニュアンスも選べるよ。',
      afterEn: '“I’m wiped today.”',
      afterTip: '「もう電池切れ…」の感じがそのまま出るよ。',
    },
    {
      vibe: 'VIBE: HONEST ✦',
      audio: 'audio/agree-casual.mp3',
      beforeEn: '“I agree with your opinion.”',
      beforeSub: 'ちゃんとした丁寧さ。距離を縮めたいときにも別の言い方があるよ。',
      afterEn: '“I’m with you on that.”',
      afterTip: '肩の力を抜いて「ほんとそれ！」と乗れる定番フレーズ。',
    },
    {
      vibe: 'VIBE: QUICK ✦',
      audio: 'audio/forgot-casual.mp3',
      beforeEn: '“Please wait a moment.”',
      beforeSub: '丁寧だけど、友達同士だと少しだけ改まった感じに。',
      afterEn: '“Hold on a sec!”',
      afterTip: 'とっさの間つなぎはこれでバッチリ。テンポもよくなるよ。',
    },
    {
      vibe: 'VIBE: LIGHT ✦',
      audio: 'audio/decline-casual.mp3',
      beforeEn: '“I cannot go because I am busy.”',
      beforeSub: 'はっきり伝えるにはOK。明るくまた今度にしたいときの一手。',
      afterEn: '“Rain check? I’m swamped.”',
      afterTip: '「また今度にしよ！」を軽く明るく伝えるひとこと。',
    },
  ];

  let heroIdx = 0;
  const heroSwapBtn = document.getElementById('hero-swap-btn');
  const heroSpeakBtn = document.getElementById('hero-speak-btn');
  const heroBefore = document.getElementById('hero-before');
  const heroAfter = document.getElementById('hero-after');
  const heroAfterEn = document.getElementById('hero-after-en');
  const heroAfterTip = document.getElementById('hero-after-tip');
  const heroVibeSticker = document.getElementById('hero-vibe-sticker');

  const triggerCardPop = (el) => {
    if (!el) return;
    el.classList.remove('card-pop');
    // Force reflow so animation replays cleanly
    void el.offsetWidth;
    el.classList.add('card-pop');
  };

  heroSwapBtn?.addEventListener('click', () => {
    heroIdx = (heroIdx + 1) % heroExamples.length;
    const item = heroExamples[heroIdx];
    const beforeEnEl = heroBefore.querySelector('.chat-en');
    const beforeSubEl = heroBefore.querySelector('.chat-sub');
    beforeEnEl.textContent = item.beforeEn;
    beforeSubEl.textContent = item.beforeSub;
    heroAfterEn.textContent = item.afterEn;
    heroAfterTip.textContent = item.afterTip;
    if (heroVibeSticker) {
      heroVibeSticker.textContent = item.vibe;
      heroVibeSticker.classList.remove('sticker-slap');
      void heroVibeSticker.offsetWidth;
      heroVibeSticker.classList.add('sticker-slap');
    }
    if (heroSpeakBtn?.classList.contains('is-speaking')) {
      stopCurrentAudio();
    }
    triggerCardPop(heroBefore);
    triggerCardPop(heroAfter);
  });

  heroSpeakBtn?.addEventListener('click', () => {
    const item = heroExamples[heroIdx];
    const wasSpeaking = heroSpeakBtn.classList.contains('is-speaking');
    stopCurrentAudio();
    if (wasSpeaking || !item) return;
    playAudioFile(item.audio, heroSpeakBtn, {
      fallbackText: item.afterEn.replace(/[“”]/g, ''),
      eventParams: { scenario_id: 'hero', target: item.vibe, speed: playbackRate },
    });
  });

  /* -----------------------------
   * 2. Mini-Demo Scenarios & State
   * ----------------------------- */
  const scenarios = {
    tired: {
      id: 'tired',
      tabId: 'tab-tired',
      aiOpening: 'Long day? How are you holding up?',
      aiOpeningJa: '今日、大変だった？ だいじょうぶ？',
      textbook: 'I am very tired today. I want to go home and sleep.',
      rephrases: {
        casual: {
          en: "I'm wiped. I just wanna crash.",
          logLabel: "I’m wiped",
          ja: 'もうヘトヘト。帰ってそのまま倒れたい。',
          note: 'いつもの表現でもちゃんと通じるよ。もっとヘトヘト感を出したいときは wiped（ヘトヘト）や crash（バタンと寝る）も使えるよ。',
          reply: 'Sam: Same here! Go get some rest.',
        },
        soft: {
          en: "I'm pretty beat today. Gonna head home early.",
          logLabel: "I’m pretty beat",
          ja: '今日はかなり疲れたから、早めに帰るね。',
          note: '少し柔らかめにしたいなら pretty beat が使いやすいよ。職場の同僚にも自然！',
          reply: 'Sam: Smart move. Take it easy tonight!',
        },
      },
      baseCount: 2,
      maxCount: 3,
    },
    agree: {
      id: 'agree',
      tabId: 'tab-agree',
      aiOpening: 'Honestly, working from a café beats the office.',
      aiOpeningJa: '正直、カフェで仕事する方がオフィスよりいいよね。',
      textbook: 'I agree with your opinion. That is very interesting.',
      rephrases: {
        casual: {
          en: "Totally! I'm with you on that.",
          logLabel: "I’m with you on that",
          ja: 'わかる〜！ほんとそれ！',
          note: 'I agree with you. も自然だけど、もっと気軽に乗るなら Totally! や I\'m with you on that. という引き出しもあるよ。',
          reply: 'Sam: Right? Way better coffee too.',
        },
        soft: {
          en: 'So true, honestly. It just feels nicer.',
          logLabel: 'So true, honestly.',
          ja: 'ほんとそれ。気持ちもラクだしね。',
          note: '相手の発言にゆるく共感するなら So true, honestly. がすごく自然！',
          reply: 'Sam: Yeah, total vibe upgrade.',
        },
      },
      baseCount: 3,
      maxCount: 3,
    },
    forgot: {
      id: 'forgot',
      tabId: 'tab-forgot',
      aiOpening: "Wait, didn't you have a funny story from last night?",
      aiOpeningJa: 'ねえ、昨日の面白い話あったじゃん？なんだっけ？',
      textbook: 'Please wait a moment. I forgot what I wanted to say.',
      rephrases: {
        casual: {
          en: 'Hold on a sec—I lost my train of thought.',
          logLabel: 'Hold on a sec',
          ja: 'ちょっと待って、何言おうとしたか飛んだ！',
          note: '言葉が出ないときは、正直にそう言ってOK。lost my train of thought は会話で本当によく出てくる表現！',
          reply: 'Sam: Haha, happens to me all the time.',
        },
        soft: {
          en: 'Wait, my brain just blanked for a second.',
          logLabel: 'My brain just blanked',
          ja: '待って、一瞬だけ頭が真っ白になった。',
          note: 'my brain just blanked なら、もっと直感的にパッと言えるよ。',
          reply: 'Sam: Take your time, I’m listening!',
        },
      },
      baseCount: 1,
      maxCount: 3,
    },
    invite: {
      id: 'invite',
      tabId: 'tab-invite',
      aiOpening: 'Wanna grab coffee after work?',
      aiOpeningJa: '仕事あと、コーヒーでも行かない？',
      textbook: 'Yes, that is a very good idea. I would like to go.',
      rephrases: {
        casual: {
          en: "I'm down! Let's do it.",
          logLabel: "I’m down!",
          ja: 'いくいく！ぜひやろう。',
          note: 'That is a good idea. も丁寧でOK。友達の誘いにラフにノるなら I\'m down! もあると便利だよ。',
          reply: 'Sam: Awesome! I know a chill spot nearby.',
        },
        soft: {
          en: 'Sounds good! Count me in.',
          logLabel: 'Sounds good!',
          ja: 'いいね！私も参加するよ。',
          note: '少し落ち着いたノリにしたいなら Sounds good! や Count me in. が同僚にも友達にも使いやすいよ。',
          reply: 'Sam: Sweet, see you at five!',
        },
      },
      baseCount: 2,
      maxCount: 3,
    },
    decline: {
      id: 'decline',
      tabId: 'tab-decline',
      aiOpening: "Hey, we're heading out for ramen tonight. You in?",
      aiOpeningJa: '今夜ラーメン行くけど、来る？',
      textbook: 'I am sorry, I cannot go today because I am busy.',
      rephrases: {
        casual: {
          en: "Rain check? I'm swamped tonight.",
          logLabel: 'Rain check?',
          ja: 'また今度にして！今夜、予定パンパンなんだ。',
          note: 'はっきり伝えたいときは I cannot go. でOK。「本当は行きたいけど今回はムリ」と軽く伝えるなら Rain check? も選べるよ。',
          reply: 'Sam: No worries! Next week for sure.',
        },
        soft: {
          en: 'Maybe next time! Got a lot on my plate tonight.',
          logLabel: 'Maybe next time!',
          ja: 'また今度で！今夜ちょっとバタバタしてて。',
          note: 'got a lot on my plate は「やることが山積み」の定番。角を立てずにさらっと断れるよ。',
          reply: 'Sam: Totally get it. Catch you next time!',
        },
      },
      baseCount: 1,
      maxCount: 3,
    },
  };

  const scenarioOrder = ['tired', 'agree', 'forgot', 'invite', 'decline'];

  let completedSet = new Set();
  let chosenTones = {};
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_DEMO) || '[]');
    if (Array.isArray(saved)) {
      completedSet = new Set(saved.filter((id) => scenarios[id]));
    }
    const savedTones = JSON.parse(localStorage.getItem(STORAGE_KEY_TONES) || '{}');
    if (savedTones && typeof savedTones === 'object') {
      chosenTones = savedTones;
    }
  } catch {
    completedSet = new Set();
    chosenTones = {};
  }

  const persistTones = () => {
    try {
      localStorage.setItem(STORAGE_KEY_TONES, JSON.stringify(chosenTones));
    } catch {
      // ignore storage errors
    }
  };

  let currentScenarioId = 'tired';
  let currentStep = 1; // 1 = ready to send, 2 = feedback shown, 3 = graduated
  let currentTone = 'casual';

  const tabs = Array.from(document.querySelectorAll('.demo-tab'));
  const demoPanel = document.getElementById('demo-panel');
  const stepIndicator = document.getElementById('demo-step-indicator');
  const stepDots = [
    document.getElementById('step-dot-1'),
    document.getElementById('step-dot-2'),
    document.getElementById('step-dot-3'),
  ];
  const completedCountEl = document.getElementById('demo-completed-count');

  const aiOpeningEl = document.getElementById('ai-opening');
  const aiOpeningJaEl = document.getElementById('ai-opening-ja');
  const choiceEnEl = document.getElementById('choice-en');

  const userSentRow = document.getElementById('user-sent-row');
  const userSentEn = document.getElementById('user-sent-en');
  const aiFeedbackRow = document.getElementById('ai-feedback-row');
  const rephraseEnEl = document.getElementById('rephrase-en');
  const rephraseJaEl = document.getElementById('rephrase-ja');
  const feedbackNoteEl = document.getElementById('feedback-note');
  const userRetryRow = document.getElementById('user-retry-row');
  const userRetryEn = document.getElementById('user-retry-en');
  const userRetryReply = document.getElementById('user-retry-reply');

  const dockStep1 = document.getElementById('dock-step-1');
  const dockStep2 = document.getElementById('dock-step-2');
  const dockStep3 = document.getElementById('dock-step-3');
  const sendTextbookBtn = document.getElementById('send-textbook-btn');
  const retryBtn = document.getElementById('retry-btn');
  const nextScenarioBtn = document.getElementById('next-scenario-btn');
  const toneBtns = Array.from(document.querySelectorAll('.tone-btn'));
  const speechNotice = document.getElementById('speech-notice');

  const persistCompleted = () => {
    try {
      localStorage.setItem(STORAGE_KEY_DEMO, JSON.stringify([...completedSet]));
    } catch {
      // ignore storage errors
    }
  };

  const renderRephrase = () => {
    const scenario = scenarios[currentScenarioId];
    const data = scenario.rephrases[currentTone];
    rephraseEnEl.textContent = data.en;
    rephraseJaEl.textContent = data.ja;
    feedbackNoteEl.textContent = data.note;

    toneBtns.forEach((btn) => {
      const active = btn.dataset.tone === currentTone;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  };

  const renderDemo = () => {
    const scenario = scenarios[currentScenarioId];

    // Update tabs & panel aria
    tabs.forEach((tab) => {
      const selected = tab.dataset.scenario === currentScenarioId;
      tab.setAttribute('aria-selected', String(selected));
      tab.setAttribute('tabindex', selected ? '0' : '-1');
      const doneBadge = tab.querySelector('.tab-done');
      if (doneBadge) doneBadge.hidden = !completedSet.has(tab.dataset.scenario);
    });
    demoPanel.setAttribute('aria-labelledby', scenario.tabId);

    // Content
    aiOpeningEl.textContent = scenario.aiOpening;
    aiOpeningJaEl.textContent = scenario.aiOpeningJa;
    choiceEnEl.textContent = scenario.textbook;
    userSentEn.textContent = scenario.textbook;
    renderRephrase();

    // Step visibility
    userSentRow.hidden = currentStep < 2;
    aiFeedbackRow.hidden = currentStep < 2;
    userRetryRow.hidden = currentStep < 3;

    dockStep1.hidden = currentStep !== 1;
    dockStep2.hidden = currentStep !== 2;
    dockStep3.hidden = currentStep !== 3;

    stepDots.forEach((dot, i) => {
      if (!dot) return;
      const stepNum = i + 1;
      dot.classList.toggle('is-active', stepNum === currentStep);
      dot.classList.toggle('is-done', stepNum < currentStep || (currentStep === 3 && stepNum === 3));
    });

    if (currentStep === 1) {
      stepIndicator.textContent = 'ステップ 1 / 3：まずはいつものひとことから';
    } else if (currentStep === 2) {
      stepIndicator.textContent = 'ステップ 2 / 3：好きなトーンを選んで試そう';
    } else {
      const chosen = scenario.rephrases[currentTone];
      userRetryEn.textContent = chosen.en;
      userRetryReply.textContent = chosen.reply;
      stepIndicator.textContent = 'ステップ 3 / 3：ナイス！引き出しが1つ増えた';
    }

    // Next scenario button label
    const idx = scenarioOrder.indexOf(currentScenarioId);
    const allDone = completedSet.size === scenarioOrder.length;
    nextScenarioBtn.textContent = allDone
      ? '別の場面をもう一度見る →'
      : idx === scenarioOrder.length - 1
        ? '最初の場面へ戻る →'
        : '次の場面を試す →';

    completedCountEl.textContent = String(completedSet.size);
    hideSpeechNotice();
  };

  /* -----------------------------
   * 3. Live Graduation Log Sync
   * ----------------------------- */
  const statGraduatedEl = document.getElementById('stat-graduated');
  const statTotalDemoEl = document.getElementById('stat-total-demo');
  const resetLogBtn = document.getElementById('reset-log-btn');

  const syncGraduationLog = () => {
    let graduatedCount = 0;

    scenarioOrder.forEach((id) => {
      const scenario = scenarios[id];
      const itemEl = document.querySelector(`.log-item[data-log-id="${id}"]`);
      if (!itemEl) return;

      const count = Math.min(
        scenario.maxCount,
        scenario.baseCount + (completedSet.has(id) ? 1 : 0)
      );
      const isGraduated = count >= scenario.maxCount;
      if (isGraduated) graduatedCount += 1;

      itemEl.classList.toggle('is-graduated', isGraduated);

      // Update displayed target phrase to match the exact nuance the user picked
      const chosenToneKey = chosenTones[id] === 'soft' ? 'soft' : 'casual';
      const logToEl = itemEl.querySelector('.log-to');
      if (logToEl && scenario.rephrases[chosenToneKey]?.logLabel) {
        logToEl.textContent = scenario.rephrases[chosenToneKey].logLabel;
      }

      const badge = itemEl.querySelector('[data-status-badge]');
      const progressTrack = itemEl.querySelector('[role="progressbar"]');
      const progressFill = itemEl.querySelector('.progress-fill');
      const countLabel = itemEl.querySelector('[data-log-count]');

      progressTrack?.setAttribute('aria-valuenow', String(count));
      if (progressFill) {
        progressFill.style.setProperty('--progress', `${(count / scenario.maxCount) * 100}%`);
        progressFill.classList.remove('fill-coral', 'fill-mint', 'fill-purple', 'fill-yellow');
        progressFill.classList.add(
          isGraduated ? 'fill-mint' : count === 2 ? 'fill-coral' : 'fill-purple'
        );
      }

      if (badge) {
        badge.classList.remove('badge-mint', 'badge-orange', 'badge-purple');
        if (isGraduated) {
          badge.textContent = '✓ こなれた！';
          badge.classList.add('badge-mint');
        } else if (count === 2) {
          badge.textContent = 'あと1回！';
          badge.classList.add('badge-orange');
        } else {
          badge.textContent = '練習中';
          badge.classList.add('badge-purple');
        }
      }

      if (countLabel) {
        countLabel.textContent = isGraduated
          ? `${count} / ${scenario.maxCount} 回 自分の言葉になった`
          : `${count} / ${scenario.maxCount} 回 会話で試せた`;
      }
    });

    if (statGraduatedEl) statGraduatedEl.textContent = String(graduatedCount);
    if (statTotalDemoEl) statTotalDemoEl.textContent = `${completedSet.size} / ${scenarioOrder.length}`;
  };

  /* -----------------------------
   * 4. Confetti Burst (Reduced-motion safe)
   * ----------------------------- */
  const confettiLayer = document.getElementById('confetti-layer');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const burstConfetti = (originEl) => {
    if (!confettiLayer || prefersReducedMotion.matches) return;
    const rect = originEl.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;
    const colors = ['#FF5C35', '#18B57C', '#FFD84D', '#7C5CFC', '#FFFFFF'];

    for (let i = 0; i < 20; i += 1) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      const angle = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.35;
      const dist = 65 + Math.random() * 120;
      const dx = `${Math.cos(angle) * dist}px`;
      const dy = `${Math.sin(angle) * dist - 45}px`;
      const rot = `${(Math.random() - 0.5) * 520}deg`;
      piece.style.left = `${originX}px`;
      piece.style.top = `${originY}px`;
      piece.style.background = colors[i % colors.length];
      piece.style.setProperty('--dx', dx);
      piece.style.setProperty('--dy', dy);
      piece.style.setProperty('--rot', rot);
      confettiLayer.appendChild(piece);
      window.setTimeout(() => piece.remove(), 1050);
    }
  };

  /* -----------------------------
   * 5. Demo Event Handlers
   * ----------------------------- */
  const selectScenario = (id, focusTab = false) => {
    if (!scenarios[id]) return;
    currentScenarioId = id;
    currentTone = completedSet.has(id) && chosenTones[id] === 'soft' ? 'soft' : 'casual';
    currentStep = completedSet.has(id) ? 3 : 1;
    renderDemo();
    if (focusTab) {
      document.getElementById(scenarios[id].tabId)?.focus();
    }
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      selectScenario(tab.dataset.scenario);
    });

    tab.addEventListener('keydown', (e) => {
      let targetIndex = null;
      if (e.key === 'ArrowRight') targetIndex = (index + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') targetIndex = (index - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') targetIndex = 0;
      else if (e.key === 'End') targetIndex = tabs.length - 1;
      if (targetIndex !== null) {
        e.preventDefault();
        selectScenario(tabs[targetIndex].dataset.scenario, true);
      }
    });
  });

  // Also allow switching tone even on Step 3 and immediately reflect it in the log
  toneBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      stopCurrentAudio();
      currentTone = btn.dataset.tone;
      if (completedSet.has(currentScenarioId)) {
        chosenTones[currentScenarioId] = currentTone;
        persistTones();
        if (currentStep === 3) {
          const chosen = scenarios[currentScenarioId].rephrases[currentTone];
          userRetryEn.textContent = chosen.en;
          userRetryReply.textContent = chosen.reply;
        }
        syncGraduationLog();
      }
      renderRephrase();
      trackEvent('demo_tone_switch', { scenario_id: currentScenarioId, tone: currentTone });
    });
  });

  sendTextbookBtn?.addEventListener('click', () => {
    currentStep = 2;
    renderDemo();
    trackEvent('demo_send', { scenario_id: currentScenarioId });
  });

  retryBtn?.addEventListener('click', () => {
    completedSet.add(currentScenarioId);
    chosenTones[currentScenarioId] = currentTone;
    persistCompleted();
    persistTones();
    currentStep = 3;
    renderDemo();
    syncGraduationLog();
    burstConfetti(retryBtn);
    trackEvent('demo_complete', {
      scenario_id: currentScenarioId,
      tone: currentTone,
      completed_total: completedSet.size,
    });
  });

  nextScenarioBtn?.addEventListener('click', () => {
    const nextUnfinished = scenarioOrder.find((id) => !completedSet.has(id));
    if (nextUnfinished) {
      selectScenario(nextUnfinished);
    } else {
      const nextIdx = (scenarioOrder.indexOf(currentScenarioId) + 1) % scenarioOrder.length;
      const nextId = scenarioOrder[nextIdx];
      currentScenarioId = nextId;
      currentTone = 'casual';
      currentStep = 1;
      renderDemo();
    }
  });

  resetLogBtn?.addEventListener('click', () => {
    completedSet.clear();
    chosenTones = {};
    persistCompleted();
    persistTones();
    currentTone = 'casual';
    currentStep = 1;
    renderDemo();
    syncGraduationLog();
  });

  /* -----------------------------
   * 5b. Nuance Ladder Interaction
   * ----------------------------- */
  const nuanceRows = Array.from(document.querySelectorAll('.nuance-row'));
  const nuanceCaption = document.getElementById('nuance-caption');
  nuanceRows.forEach((row) => {
    row.addEventListener('click', () => {
      nuanceRows.forEach((other) => {
        const active = other === row;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      if (nuanceCaption && row.dataset.nuanceNote) {
        nuanceCaption.textContent = row.dataset.nuanceNote;
      }
      const lvl = row.querySelector('.nuance-level')?.textContent?.trim() || '';
      const audioSrc = row.dataset.nuanceAudio;
      if (audioSrc) {
        stopCurrentAudio();
        playAudioFile(audioSrc, row, {
          activeClass: 'is-playing',
          fallbackText: row.querySelector('.nuance-en')?.textContent?.trim() || '',
          eventParams: { scenario_id: 'nuance_ladder', target: lvl, speed: playbackRate },
        });
      }
      trackEvent('nuance_select', { level: lvl });
    });
  });

  /* -----------------------------
   * 5c. Day 1 -> Day 3 -> Day 14 Story Timeline
   * ----------------------------- */
  const storyDays = ['1', '3', '14'];
  const storyTabs = Array.from(document.querySelectorAll('[data-story-select]'));
  const storySteps = Array.from(document.querySelectorAll('[data-story-day]'));
  const storyMilestone = document.getElementById('story-milestone');
  const storyReplayBtn = document.getElementById('story-replay-btn');
  let storyTimerIds = [];

  const setStoryDay = (targetDay) => {
    const targetIdx = storyDays.indexOf(String(targetDay));
    storyTabs.forEach((tab) => {
      tab.setAttribute('aria-pressed', String(tab.dataset.storySelect === String(targetDay)));
    });
    storySteps.forEach((step) => {
      const idx = storyDays.indexOf(step.dataset.storyDay);
      step.classList.toggle('is-reached', idx <= targetIdx);
      step.classList.toggle('is-current', idx === targetIdx);
    });
    if (storyMilestone) {
      storyMilestone.hidden = String(targetDay) !== '14';
    }
  };

  storyTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      storyTimerIds.forEach((id) => clearTimeout(id));
      storyTimerIds = [];
      setStoryDay(tab.dataset.storySelect);
      trackEvent('story_day_select', { day: Number(tab.dataset.storySelect) });
    });
  });

  storyReplayBtn?.addEventListener('click', () => {
    storyTimerIds.forEach((id) => clearTimeout(id));
    storyTimerIds = [];
    setStoryDay('1');
    storyTimerIds.push(
      window.setTimeout(() => setStoryDay('3'), 1200),
      window.setTimeout(() => setStoryDay('14'), 2500)
    );
  });

  setStoryDay('14');

  /* -----------------------------
   * 6. Natural Audio Playback (Pre-generated Neural MP3 + Web Speech Fallback)
   * ----------------------------- */
  const audioCache = new Map();
  let activeAudio = null;
  let playbackRate = 1;

  const speedBtns = Array.from(document.querySelectorAll('.speed-btn'));
  speedBtns.forEach((sBtn) => {
    sBtn.addEventListener('click', () => {
      const nextRate = Number(sBtn.dataset.speed) || 1;
      playbackRate = nextRate;
      speedBtns.forEach((other) => {
        const active = other === sBtn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      if (activeAudio) {
        activeAudio.playbackRate = playbackRate;
      }
    });
  });

  const showSpeechNotice = (msg) => {
    if (!speechNotice) return;
    speechNotice.textContent = msg;
    speechNotice.hidden = false;
  };

  function clearSpeakingState() {
    document.querySelectorAll('.speak-btn.is-speaking').forEach((other) => {
      other.classList.remove('is-speaking');
    });
    document.querySelectorAll('.nuance-row.is-playing').forEach((other) => {
      other.classList.remove('is-playing');
    });
  }

  async function playAudioFile(clipPath, controlEl, opts = {}) {
    const activeClass = opts.activeClass || 'is-speaking';
    let audio = audioCache.get(clipPath);
    if (!audio) {
      audio = new Audio(clipPath);
      audio.preload = 'auto';
      audioCache.set(clipPath, audio);
    }

    audio.currentTime = 0;
    audio.playbackRate = playbackRate;
    activeAudio = audio;
    controlEl?.classList.add(activeClass);

    audio.onended = () => {
      if (activeAudio === audio) activeAudio = null;
      controlEl?.classList.remove(activeClass);
    };
    audio.onerror = () => {
      if (activeAudio === audio) activeAudio = null;
      controlEl?.classList.remove(activeClass);
      if (opts.fallbackText && controlEl) playSpeechFallback(opts.fallbackText, controlEl);
    };

    try {
      await audio.play();
      if (opts.eventParams) {
        trackEvent('audio_play', opts.eventParams);
      }
    } catch {
      if (activeAudio === audio) activeAudio = null;
      controlEl?.classList.remove(activeClass);
      if (opts.fallbackText && controlEl) playSpeechFallback(opts.fallbackText, controlEl);
    }
  }

  function stopCurrentAudio() {
    if (activeAudio) {
      activeAudio.pause();
      activeAudio.currentTime = 0;
      activeAudio = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    clearSpeakingState();
  }

  function hideSpeechNotice() {
    stopCurrentAudio();
    if (!speechNotice) return;
    speechNotice.hidden = true;
    speechNotice.textContent = '';
  }

  const getClipPath = (targetId) => {
    if (targetId === 'ai-opening') {
      return `audio/${currentScenarioId}-opening.mp3`;
    }
    if (targetId === 'rephrase-en') {
      return `audio/${currentScenarioId}-${currentTone}.mp3`;
    }
    return null;
  };

  const pickBestVoice = (voices) => {
    const preferredPatterns = [
      /natural/i,
      /neural/i,
      /aria|ava|andrew|brian|emma/i,
      /samantha|alex|daniel/i,
      /google us english/i,
    ];
    const enUS = voices.filter((v) => v.lang.startsWith('en-US'));
    for (const pattern of preferredPatterns) {
      const match = enUS.find((v) => pattern.test(v.name));
      if (match) return match;
    }
    return enUS[0] || voices.find((v) => v.lang.startsWith('en')) || null;
  };

  const playSpeechFallback = (text, btn) => {
    if (!('speechSynthesis' in window)) {
      showSpeechNotice('音声を再生できませんでした。声に出して読んでみてください！');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = playbackRate < 1 ? 0.8 : 0.96;
      const bestVoice = pickBestVoice(window.speechSynthesis.getVoices());
      if (bestVoice) utterance.voice = bestVoice;
      btn.classList.add('is-speaking');
      utterance.addEventListener('end', () => btn.classList.remove('is-speaking'), { once: true });
      utterance.addEventListener('error', () => btn.classList.remove('is-speaking'), { once: true });
      window.speechSynthesis.speak(utterance);
      if (speechNotice) {
        speechNotice.hidden = true;
        speechNotice.textContent = '';
      }
    } catch {
      btn.classList.remove('is-speaking');
      showSpeechNotice('音声を再生できませんでした。音量やマナーモードを確認して、もう一度お試しください。');
    }
  };

  document.querySelectorAll('.speak-btn[data-speak-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.dataset.speakTarget;
      const targetEl = document.getElementById(targetId);
      const text = targetEl?.textContent?.trim();
      if (!text) return;

      // Toggle off if the same button is already playing
      const wasSpeaking = btn.classList.contains('is-speaking');
      stopCurrentAudio();
      if (wasSpeaking) return;

      if (speechNotice) {
        speechNotice.hidden = true;
        speechNotice.textContent = '';
      }

      const clipPath = getClipPath(targetId);
      if (!clipPath) {
        playSpeechFallback(text, btn);
        return;
      }

      playAudioFile(clipPath, btn, {
        fallbackText: text,
        eventParams: { scenario_id: currentScenarioId, target: targetId, speed: playbackRate },
      });
    });
  });

  /* -----------------------------
   * 7. Waitlist Form Validation (Modern :user-invalid + ARIA sync)
   * ----------------------------- */
  const waitlistAuthWrap = document.getElementById('waitlist-auth-wrap');
  const googleWaitlistBtn = document.getElementById('google-waitlist-btn');
  const googleWaitlistLabel = document.getElementById('google-waitlist-label');
  const waitlistForm = document.getElementById('waitlist-form');
  const waitlistEmail = document.getElementById('waitlist-email');
  const waitlistSuccess = document.getElementById('waitlist-success');
  const waitlistMockNote = document.getElementById('waitlist-mock-note');
  const registeredEmailEl = document.getElementById('registered-email');
  const resetWaitlistBtn = document.getElementById('reset-waitlist-btn');
  const waitlistNetworkError = document.getElementById('waitlist-network-error');
  const waitlistSubmitBtn = waitlistForm?.querySelector('.submit-btn');
  const announcer = document.getElementById('a11y-announcer');

  let announceTimer;
  const flagged = new WeakSet();
  const announced = new WeakSet();
  const dirtyState = new WeakMap();
  const supportsUserInvalid = typeof CSS !== 'undefined' && CSS.supports('selector(:user-invalid)');

  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const announceError = (el) => {
    if (!announcer) return;
    const errorEl = document.getElementById(el.dataset.error);
    if (!errorEl) return;
    const text = errorEl.textContent.replace(/\s+/g, ' ').trim();
    clearTimeout(announceTimer);
    announcer.textContent = '';
    announceTimer = setTimeout(() => {
      announcer.textContent = text;
    }, 400);
  };

  const syncAria = (el, announce = false) => {
    if (!el || !el.matches?.('input')) return;
    const invalid = el.classList.contains('user-invalid-fallback') ||
      (supportsUserInvalid && el.matches(':user-invalid'));

    if (invalid) {
      if (announce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
    }
  };

  const updateFallback = (input, forceInvalid = false) => {
    const valid = input.validity.valid;
    if (forceInvalid && !valid) {
      input.classList.add('user-invalid-fallback');
      input.classList.remove('user-valid-fallback');
      return;
    }
    if (valid) {
      input.classList.remove('user-invalid-fallback');
    }
    if (supportsUserInvalid) return;
    input.classList.toggle('user-invalid-fallback', !valid);
    input.classList.toggle('user-valid-fallback', valid);
  };

  if (waitlistEmail) {
    waitlistEmail.setAttribute('aria-invalid', 'false');

    waitlistEmail.addEventListener('input', () => {
      const state = dirtyState.get(waitlistEmail) || { interacted: false, blurred: false };
      state.interacted = true;
      dirtyState.set(waitlistEmail, state);
      if (waitlistEmail.validity.valid || (!supportsUserInvalid && state.blurred)) {
        updateFallback(waitlistEmail);
      }
      syncAria(waitlistEmail);
    });

    waitlistEmail.addEventListener('blur', () => {
      const state = dirtyState.get(waitlistEmail) || { interacted: false, blurred: false };
      state.blurred = true;
      dirtyState.set(waitlistEmail, state);
      if (!supportsUserInvalid && state.interacted) updateFallback(waitlistEmail);
      syncAria(waitlistEmail, true);
    });

    waitlistEmail.addEventListener('invalid', () => {
      dirtyState.set(waitlistEmail, { interacted: true, blurred: true });
      updateFallback(waitlistEmail, true);
      announced.add(waitlistEmail);
      syncAria(waitlistEmail);
    });
  }

  const showWaitlistSuccess = (email) => {
    if (!waitlistForm || !waitlistSuccess || !registeredEmailEl) return;
    registeredEmailEl.textContent = email;
    if (waitlistMockNote) waitlistMockNote.hidden = isLiveWaitlist;
    if (waitlistNetworkError) waitlistNetworkError.hidden = true;
    if (waitlistAuthWrap) waitlistAuthWrap.hidden = true;
    waitlistForm.hidden = true;
    waitlistSuccess.hidden = false;
  };

  const showWaitlistForm = () => {
    if (!waitlistForm || !waitlistSuccess || !waitlistEmail) return;
    if (waitlistAuthWrap) waitlistAuthWrap.hidden = false;
    waitlistForm.hidden = false;
    waitlistSuccess.hidden = true;
    if (waitlistNetworkError) waitlistNetworkError.hidden = true;
    waitlistForm.reset();
    waitlistEmail.classList.remove('user-invalid-fallback', 'user-valid-fallback');
    waitlistEmail.setAttribute('aria-invalid', 'false');
    linkError(waitlistEmail, false);
    dirtyState.delete(waitlistEmail);
    announced.delete(waitlistEmail);
    flagged.delete(waitlistEmail);
  };

  const showWaitlistNetworkError = (msg) => {
    if (!waitlistNetworkError) return;
    waitlistNetworkError.textContent = msg;
    waitlistNetworkError.hidden = false;
  };

  googleWaitlistBtn?.addEventListener('click', async () => {
    if (waitlistNetworkError) waitlistNetworkError.hidden = true;
    const originalLabel = googleWaitlistLabel?.textContent || 'Googleで1タップ登録';

    if (googleWaitlistBtn) googleWaitlistBtn.disabled = true;
    if (googleWaitlistLabel) googleWaitlistLabel.textContent = 'Googleに確認中…';

    try {
      const {
        db,
        auth,
        doc,
        getDoc,
        setDoc,
        updateDoc,
        serverTimestamp,
        GoogleAuthProvider,
        signInWithPopup,
      } = await getFirebaseClients();

      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      if (!user?.email) {
        showWaitlistNetworkError('Googleアカウントのメールアドレスを取得できませんでした。下のメール欄からご登録ください。');
        return;
      }

      const demoCount = Math.min(5, Math.max(0, Math.trunc(completedSet.size)));
      const entryRef = doc(db, 'waitlist', user.uid);
      const existing = await getDoc(entryRef);

      if (existing.exists()) {
        const prevCount = typeof existing.data().demoCompletedCount === 'number'
          ? existing.data().demoCompletedCount
          : 0;
        await updateDoc(entryRef, {
          demoCompletedCount: Math.max(prevCount, demoCount),
        });
      } else {
        await setDoc(entryRef, {
          email: user.email,
          uid: user.uid,
          authMethod: 'google',
          demoCompletedCount: demoCount,
          source: 'offscript-lp',
          createdAt: serverTimestamp(),
        });
      }

      try {
        localStorage.setItem(STORAGE_KEY_EMAIL, user.email);
      } catch {
        // ignore storage errors
      }
      showWaitlistSuccess(user.email);
      burstConfetti(waitlistSuccess);
      trackEvent('waitlist_submit', { method: 'google', demo_completed_count: demoCount });
    } catch (err) {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      if (code === 'auth/unauthorized-domain') {
        showWaitlistNetworkError('ただいまGoogleでの登録を調整中です。下のメール欄からご登録ください。');
        return;
      }
      if (code === 'auth/operation-not-allowed') {
        showWaitlistNetworkError('ただいまGoogleでの登録を準備中です。下のメール欄からご登録ください。');
        return;
      }
      if (code === 'auth/popup-blocked') {
        showWaitlistNetworkError('ログイン画面を開けませんでした。下のメール欄からご登録ください。');
        return;
      }
      firebaseClientsPromise = null;
      showWaitlistNetworkError('Googleでの登録に失敗しました。下のメール欄からご登録いただくか、もう一度お試しください。');
    } finally {
      if (googleWaitlistBtn) googleWaitlistBtn.disabled = false;
      if (googleWaitlistLabel) googleWaitlistLabel.textContent = originalLabel;
    }
  });

  waitlistForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!waitlistEmail) return;

    if (!waitlistEmail.checkValidity()) {
      dirtyState.set(waitlistEmail, { interacted: true, blurred: true });
      updateFallback(waitlistEmail, true);
      syncAria(waitlistEmail, true);
      waitlistEmail.focus();
      return;
    }

    const email = waitlistEmail.value.trim();
    if (waitlistNetworkError) waitlistNetworkError.hidden = true;

    if (isLiveWaitlist) {
      const originalLabel = waitlistSubmitBtn?.textContent || '先行アクセスに登録する';
      if (waitlistSubmitBtn) {
        waitlistSubmitBtn.disabled = true;
        waitlistSubmitBtn.textContent = '登録中…';
      }

      try {
        const { db, collection, addDoc, serverTimestamp } = await getFirebaseClients();
        await addDoc(collection(db, 'waitlist'), {
          email: email.toLowerCase(),
          demoCompletedCount: Math.min(5, Math.max(0, Math.trunc(completedSet.size))),
          source: 'offscript-lp',
          createdAt: serverTimestamp(),
        });
      } catch {
        firebaseClientsPromise = null;
        showWaitlistNetworkError('登録できませんでした。ネット接続を確認して、もう一度お試しください。');
        return;
      } finally {
        if (waitlistSubmitBtn) {
          waitlistSubmitBtn.disabled = false;
          waitlistSubmitBtn.textContent = originalLabel;
        }
      }
    }

    try {
      localStorage.setItem(STORAGE_KEY_EMAIL, email);
    } catch {
      // ignore storage errors
    }
    showWaitlistSuccess(email);
    burstConfetti(waitlistSuccess);
    trackEvent('waitlist_submit', {
      method: 'email',
      demo_completed_count: Math.min(5, Math.max(0, Math.trunc(completedSet.size))),
    });
  });

  resetWaitlistBtn?.addEventListener('click', () => {
    try {
      localStorage.removeItem(STORAGE_KEY_EMAIL);
    } catch {
      // ignore storage errors
    }
    showWaitlistForm();
    waitlistEmail?.focus();
  });

  // Restore saved mock email if present
  try {
    const savedEmail = localStorage.getItem(STORAGE_KEY_EMAIL);
    if (savedEmail) showWaitlistSuccess(savedEmail);
  } catch {
    // ignore storage errors
  }

  const waitlistStatusNote = document.getElementById('waitlist-status-note');
  if (waitlistStatusNote) {
    if (!isLiveWaitlist) {
      waitlistStatusNote.textContent = '現在はテスト表示のため、入力内容は送信・保存されません。';
      waitlistStatusNote.hidden = false;
    } else {
      waitlistStatusNote.hidden = true;
    }
  }

  // Initial render
  if (completedSet.has(currentScenarioId)) {
    currentTone = chosenTones[currentScenarioId] === 'soft' ? 'soft' : 'casual';
    currentStep = 3;
  }
  renderDemo();
  syncGraduationLog();

  /* -----------------------------
   * 8. One-Tap Phrase Copy ("Copied!")
   * ----------------------------- */
  const copyTextSafely = async (text) => {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // fall back to execCommand below
      }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  };

  const copyTimers = new WeakMap();

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.dataset.copyTarget;
      const targetEl = document.getElementById(targetId);
      const raw = targetEl?.textContent?.trim() || '';
      const clean = raw.replace(/^[“"]+|[”"]+$/g, '');
      if (!clean) return;

      const labelEl = btn.querySelector('.copy-label');
      const ok = await copyTextSafely(clean);
      if (!ok) return;

      clearTimeout(copyTimers.get(btn));
      btn.classList.remove('is-copied');
      void btn.offsetWidth;
      btn.classList.add('is-copied');
      if (labelEl) labelEl.textContent = 'Copied!';

      trackEvent('phrase_copy', {
        source: btn.dataset.copySource || 'lp',
        phrase: clean,
      });

      const timer = window.setTimeout(() => {
        btn.classList.remove('is-copied');
        if (labelEl) labelEl.textContent = 'コピー';
      }, 1600);
      copyTimers.set(btn, timer);
    });
  });

  /* -----------------------------
   * 9. Subtle Scroll Reveal (reduced-motion safe)
   * ----------------------------- */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      stopCurrentAudio();
    }
  });
  if ('IntersectionObserver' in window && !prefersReducedMotion.matches) {
    const targets = document.querySelectorAll(
      '.pain-card, .nuance-card, .demo-shell, .step-card, .story-card, .log-board, .note-card'
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );
    targets.forEach((el) => {
      el.classList.add('reveal-ready');
      observer.observe(el);
    });
  }
})();
