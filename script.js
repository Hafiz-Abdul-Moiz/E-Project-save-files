(function () {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const store = {
    get(key, fallback) { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch (e) { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} }
  };

  const state = {
    currentId: "abdus-salam",
    tab: "story",
    filter: "all",
    saved: new Set(store.get("lumen-html-saved", [])),
    galleryIndex: 0,
    quizAnswers: {},
    quizSubmitted: false
  };

  const concepts = {
    electroweak: {
      title: "Electroweak unification",
      category: "Fundamental forces",
      hook: "What if electromagnetism and the weak force were two faces of the same interaction?",
      formula: "SU(2)L × U(1)Y → U(1)em",
      summary: "At everyday energies, electromagnetism and the weak force look completely different. Salam, Glashow and Weinberg showed that at very high energies they can be described inside one mathematical framework.",
      points: [["Different at low energy", "Electromagnetism acts over long distances, while the weak force is extremely short-ranged."], ["Connected at high energy", "As energy increases, the distinction softens and the unified structure becomes visible."], ["Testable predictions", "The theory predicted neutral weak currents and the W and Z bosons."], ["More than an equation", "It showed that symmetry can guide physicists toward a deeper description of nature."]]
    },
    qed: {
      title: "Quantum electrodynamics",
      category: "Quantum physics",
      hook: "How can a particle take every possible path — and why does that make calculations easier?",
      formula: "α ≈ 1/137",
      summary: "QED is the quantum theory of how light and charged particles interact. Feynman reformulated it using path integrals and diagrams, turning intimidating calculations into visual bookkeeping.",
      points: [["Paths, not single tracks", "The path-integral approach sums contributions from all possible paths."], ["Diagrams as bookkeeping", "Straight lines represent matter particles, wavy lines photons, and meeting points interactions."], ["Probabilities with precision", "QED predicts quantities such as the electron’s magnetic moment with extraordinary accuracy."], ["A teachable revolution", "Feynman’s visual language made a difficult quantum field theory easier to calculate and explain."]]
    },
    relativity: {
      title: "Space, time and relativity",
      category: "Space and gravity",
      hook: "What if space and time are not a fixed stage, but something flexible that matter can curve?",
      formula: "E = mc²",
      summary: "Special relativity links space and time and makes the speed of light a universal constant. General relativity describes gravity as the geometry of spacetime, shaped by matter and energy.",
      points: [["One spacetime", "Space and time are connected into a four-dimensional fabric."], ["Motion changes time", "Observers moving relative to one another can disagree about elapsed time and length."], ["Gravity is geometry", "Mass and energy curve spacetime, and objects follow the resulting geometry."], ["Evidence everywhere", "Light bending, GPS corrections and gravitational waves all support relativity."]]
    },
    radioactivity: {
      title: "Radioactivity and unstable atoms",
      category: "Atoms and matter",
      hook: "How can an atom change its identity all by itself — and how did Marie Curie measure something invisible?",
      formula: "N(t) = N₀e^(−λt)",
      summary: "Radioactivity is the spontaneous transformation of unstable atomic nuclei. Marie and Pierre Curie showed that it is an atomic property, discovered polonium and radium, and developed ways to measure radiation.",
      points: [["Unstable nuclei", "Some nuclei transform toward a lower-energy state."], ["Three familiar forms", "Alpha, beta and gamma radiation differ in what is emitted and how matter absorbs them."], ["Measurement before fear", "Curie’s instruments turned an invisible phenomenon into quantitative experimental science."], ["Benefit and risk", "The same properties that enable medical treatments require careful protection."]]
    }
  };

  const quiz = [
    { question: "Which scientist shared the 1979 Nobel Prize in Physics for electroweak unification?", options: ["Albert Einstein", "Abdus Salam", "Marie Curie", "Richard Feynman"], answer: 1, explanation: "Abdus Salam shared the prize with Sheldon Glashow and Steven Weinberg." },
    { question: "Marie Curie won her second Nobel Prize in which field?", options: ["Physics", "Literature", "Chemistry", "Medicine"], answer: 2, explanation: "She won the 1911 Nobel Prize in Chemistry." },
    { question: "Einstein’s 1921 Nobel citation specifically recognised his work on…", options: ["The photoelectric effect", "Black holes", "GPS", "The laser"], answer: 0, explanation: "The Nobel was awarded for the photoelectric effect, not for relativity." },
    { question: "Which visual tool did Feynman introduce to simplify particle interactions?", options: ["Feynman diagrams", "Venn diagrams", "Punnett squares", "Bar charts"], answer: 0, explanation: "Feynman diagrams turned complex equations into simple visual calculations." }
  ];

  function current() { return biographies.find((item) => item.id === state.currentId) || biographies[0]; }

  function toast(message) {
    const element = $("#toast");
    element.textContent = message;
    element.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => element.classList.remove("show"), 2800);
  }

  function renderHero() {
    $("#hero-avatars").innerHTML = biographies.slice(0, 4).map((item) => `<button data-open="${item.id}" aria-label="Read ${item.name}"><img src="${item.image}" alt=""></button>`).join("");
    $("#hero-collage").innerHTML = biographies.slice(0, 4).map((item, index) => `<button class="hero-portrait" data-open="${item.id}"><img src="${item.image}" alt="${item.name}"><span><small>${item.years}</small><strong>${item.name}</strong></span></button>`).join("");
    const words = ["Curiosity", "Courage", "Discovery", "Resilience", "Ideas", "Legacy"];
    $("#marquee-track").innerHTML = Array.from({ length: 2 }, () => words.map((word) => `<span>${word} ✦</span>`).join("")).join("");
  }

  function renderCards() {
    let list = biographies.filter((item) => state.filter === "all" || item.category === state.filter);
    if (state.filter === "saved") list = biographies.filter((item) => state.saved.has(item.id));
    $("#scientist-grid").innerHTML = list.length ? list.map((item, index) => `
      <article class="scientist-card reveal ${item.id === state.currentId ? "selected" : ""}" data-card="${item.id}">
        <div class="scientist-image"><img src="${item.image}" alt="${item.name}" loading="lazy"><span class="scientist-number">${String(index + 1).padStart(2, "0")}</span><span class="scientist-years">${item.years}</span><button class="save-story" data-save="${item.id}" aria-label="Save ${item.name}">${state.saved.has(item.id) ? "★" : "☆"}</button></div>
        <div class="scientist-card-body"><small>${item.field}</small><h3>${item.name}</h3><p>${item.tagline}</p><span class="card-category">${item.category}</span></div>
      </article>`).join("") : `<div class="empty-reflections" style="grid-column:1/-1"><h3>Your reading list is waiting.</h3><p>Open any biography and tap the star to save it here.</p></div>`;
    $("#saved-count").textContent = state.saved.size;
    observeReveals();
  }

  function renderProfile() {
    const item = current();
    $("#profile-hero").innerHTML = `
      <img class="profile-portrait" src="${item.image}" alt="${item.name}">
      <div class="profile-copy"><span class="eyebrow"><span></span>${item.category} · ${item.field}</span><h2>${item.name}</h2><span class="native-name">${item.years} · ${item.nationality}</span><p>${item.intro}</p><div class="profile-facts"><div><small>Born</small>${item.facts[0][1]}</div><div><small>Known for</small>${item.facts[4][1]}</div></div><div class="profile-keywords">${item.facts.slice(0, 4).map((fact) => `<span>#${fact[0].replace(/\s/g, "")}</span>`).join("")}</div></div>
      <span class="profile-year">${item.years}</span>`;
    $("#now-reading").textContent = item.name;
    $("#legacy-card").innerHTML = `<span>✦</span><div><span class="eyebrow"><span></span>The lasting legacy</span><h3>What remains with us</h3><p>${item.legacy}</p></div>`;
    $("#references-card").innerHTML = `<div class="content-kicker">▤ Sources & further reading</div><a href="${item.reference}" target="_blank" rel="noreferrer"><span>Authoritative biography and facts</span><span>↗</span></a><a href="#concepts"><span>Explore the Concept Lab</span><span>→</span></a><p style="font-size:8px;color:var(--muted);margin-top:14px">Historical images are used for educational purposes and credited to their source archives.</p>`;
    renderTab();
  }

  function renderTab() {
    const item = current();
    const content = $("#profile-content");
    if (state.tab === "story") {
      content.innerHTML = `<div class="story-grid"><article class="prose-card"><div class="content-kicker">▤ The life story</div>${item.story.map((paragraph) => `<p>${paragraph}</p>`).join("")}<blockquote class="inline-quote"><p>“${item.quote}”</p><cite>${item.name}</cite></blockquote></article><aside class="story-aside"><div class="detail-card"><div class="content-kicker">◉ At a glance</div><dl class="quick-facts">${item.facts.map((fact) => `<div><dt>${fact[0]}</dt><dd>${fact[1]}</dd></div>`).join("")}</dl></div><div class="mini-note"><span>✦</span><p><strong>Why this life matters</strong>${item.legacy}</p></div></aside></div>`;
    } else if (state.tab === "journey") {
      content.innerHTML = `<div class="journey-layout"><div class="journey-intro"><div class="content-kicker">↝ The turning points</div><h3>A life, one moment at a time.</h3><p>Follow the decisions, discoveries and difficult seasons that shaped ${item.name}.</p></div><div class="timeline">${item.timeline.map((event) => `<article class="timeline-item"><span class="timeline-dot"></span><time>${event[0]}</time><div><h4>${event[1]}</h4><p>${event[2]}</p></div></article>`).join("")}</div><div class="career-graph-panel"><div class="subsection-title"><h3>Career graph</h3></div><p>Major milestones across the professional journey.</p><div class="career-graph">${item.timeline.slice(0, 5).map((event) => `<article class="career-node"><span class="career-node-period">${event[0]}</span><i></i><div><h4>${event[1]}</h4><p>${event[2]}</p></div></article>`).join("")}</div></div></div>`;
    } else if (state.tab === "research") {
      content.innerHTML = `<div class="research-grid">${item.research.map((research, index) => `<article class="research-card"><span class="research-number">0${index + 1}</span><small>Research contribution</small><h3>${research[0]}</h3><p>${research[1]}</p></article>`).join("")}</div>`;
    } else if (state.tab === "honours") {
      content.innerHTML = `${item.nobel ? `<article class="nobel-card"><span class="eyebrow light"><span></span>Nobel recognition</span><h3>“${item.nobel}”</h3><p>This citation recognises the specific research for which the Nobel Prize was awarded.</p></article>` : ""}<div class="awards-grid">${item.awards.map((award) => `<article class="award-card"><time>${award[0]}</time><h4>${award[1]}</h4></article>`).join("")}</div>`;
    } else if (state.tab === "gallery") {
      content.innerHTML = `<div class="gallery-grid">${item.gallery.map((image, index) => `<button class="gallery-card" data-gallery="${index}"><img src="${image}" alt="${item.name} archive image"><span class="gallery-overlay"><small>Archive 0${index + 1}</small><strong>${index === 0 ? item.name : "Historical archive"}</strong><span>View image ↗</span></span></button>`).join("")}</div>`;
    } else {
      content.innerHTML = `<div class="books-layout"><div class="books-intro"><div class="content-kicker">▤ The reading room</div><h3>Go a little deeper.</h3><p>Explore major publications and collected writings connected to ${item.name}.</p></div><div class="book-list">${item.books.map((book, index) => `<article class="book-row"><span class="book-index">0${index + 1}</span><div class="book-spine">${item.name.split(" ").slice(-1)}</div><div class="book-info"><small>${book[1]}</small><h4>${book[0]}</h4><p>${book[2]}</p></div></article>`).join("")}</div></div>`;
    }
    $$(".profile-tabs button").forEach((button) => button.classList.toggle("active", button.dataset.tab === state.tab));
    observeReveals();
  }

  function openStory(id) {
    state.currentId = id;
    state.tab = "story";
    renderProfile();
    $("#biography").scrollIntoView({ behavior: "smooth" });
  }

  function toggleSave(id) {
    if (state.saved.has(id)) { state.saved.delete(id); toast("Removed from your reading list."); }
    else { state.saved.add(id); toast("Saved to your reading list."); }
    store.set("lumen-html-saved", Array.from(state.saved));
    renderCards();
  }

  function openModal(id) {
    const modal = document.getElementById(id);
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    const focusable = $("input, button", modal);
    if (focusable) focusable.focus();
  }

  function closeModal(id) {
    document.getElementById(id).hidden = true;
    document.body.style.overflow = "";
  }

  function renderSearch(query) {
    const term = query.trim().toLowerCase();
    const results = biographies.filter((item) => !term || [item.name, item.field, item.category, item.tagline, ...item.research.map((entry) => entry[0])].join(" ").toLowerCase().includes(term));
    $("#search-results").innerHTML = results.length ? results.map((item) => `<button data-search-open="${item.id}"><img src="${item.image}" alt=""><span><strong>${item.name}</strong><small>${item.field} · ${item.category}</small></span><span>↗</span></button>`).join("") : `<p style="padding:25px;text-align:center;color:var(--muted);font-size:11px">No matching biography. Try a name or field.</p>`;
  }

  function openGallery(index) {
    state.galleryIndex = index;
    updateGallery();
    openModal("gallery-modal");
  }

  function updateGallery() {
    const item = current();
    const image = item.gallery[state.galleryIndex];
    $("#gallery-image").src = image;
    $("#gallery-image").alt = item.name;
    $("#gallery-index").textContent = `Archive 0${state.galleryIndex + 1} / 0${item.gallery.length}`;
    $("#gallery-title").textContent = item.name;
    $("#gallery-caption").textContent = state.galleryIndex === 0 ? "Historical portrait from the Lumen archive." : "Archival image related to the scientist’s life and work.";
    $("#gallery-prev").style.display = item.gallery.length > 1 ? "grid" : "none";
    $("#gallery-next").style.display = item.gallery.length > 1 ? "grid" : "none";
  }

  function openConcept(id) {
    const concept = concepts[id];
    $("#concept-content").innerHTML = `<span class="eyebrow"><span></span>${concept.category}</span><h2>${concept.title}</h2><p>${concept.hook}</p><div class="concept-formula-large">${concept.formula}</div><p>${concept.summary}</p><div class="concept-points">${concept.points.map((point) => `<article><h3>${point[0]}</h3><p>${point[1]}</p></article>`).join("")}</div>`;
    openModal("concept-modal");
  }

  function renderQuiz() {
    if (!state.quizSubmitted) {
      $("#quiz-content").innerHTML = `<div class="quiz-modal-head"><span class="eyebrow"><span></span>The curiosity challenge</span><h2>Four questions. One curious mind.</h2><p>Choose one answer for each question, then reveal your score.</p></div><div class="quiz-questions">${quiz.map((question, qIndex) => `<fieldset><legend>0${qIndex + 1}. ${question.question}</legend><div class="quiz-options">${question.options.map((option, oIndex) => `<button data-quiz-answer="${qIndex}" data-option="${oIndex}" class="${state.quizAnswers[qIndex] === oIndex ? "chosen" : ""}">${String.fromCharCode(65 + oIndex)}. ${option}</button>`).join("")}</div></fieldset>`).join("")}</div><div class="quiz-footer"><small>${Object.keys(state.quizAnswers).length} of ${quiz.length} answered</small><button class="button button-primary" id="quiz-submit" ${Object.keys(state.quizAnswers).length !== quiz.length ? "disabled" : ""}>Reveal my score ✦</button></div>`;
    } else {
      const score = quiz.reduce((total, question, index) => total + (state.quizAnswers[index] === question.answer ? 1 : 0), 0);
      const percent = Math.round((score / quiz.length) * 100);
      const attempts = store.get("lumen-html-quiz", []);
      attempts.push({ score, total: quiz.length, date: new Date().toISOString() });
      store.set("lumen-html-quiz", attempts);
      $("#quiz-content").innerHTML = `<div class="quiz-result"><div class="score-ring" style="--score:${percent * 3.6}deg"><span>${score}/${quiz.length}</span></div><h3>${score === quiz.length ? "Brilliantly curious!" : score >= 2 ? "A wonderful curious mind." : "Every expert was once curious."}</h3><p>You scored ${percent}%. Explore the explanations below.</p><div class="quiz-explanations">${quiz.map((question, index) => `<article class="${state.quizAnswers[index] === question.answer ? "correct" : "incorrect"}"><strong>${state.quizAnswers[index] === question.answer ? "✓" : "×"} ${question.explanation}</strong></article>`).join("")}</div><button class="button button-primary" id="quiz-reset">Try again ↻</button></div>`;
      updateQuizStats();
    }
  }

  function updateQuizStats() {
    const attempts = store.get("lumen-html-quiz", []);
    $("#quiz-stats").textContent = attempts.length ? `${attempts.length} attempt${attempts.length === 1 ? "" : "s"} · best ${Math.max(...attempts.map((item) => Math.round(item.score / item.total * 100)))}%` : "Be the first to try it";
  }

  function renderReflections() {
    const entries = store.get("lumen-html-reflections", []);
    $("#reflection-count").textContent = entries.length;
    $("#reflection-list").innerHTML = entries.length ? entries.slice(0, 8).map((entry) => `<article><div class="reflection-avatar">${entry.name.slice(0, 1).toUpperCase()}</div><div><header><strong>${entry.name}</strong><small>on ${entry.scientist}</small></header><p>${entry.message}</p><time>${new Date(entry.date).toLocaleDateString()}</time></div></article>`).join("") : `<div class="empty-reflections"><h4>The first page is waiting.</h4><p>Be the first visitor to leave a reflection in this archive.</p></div>`;
  }

  function updateTicker() {
    const now = new Date();
    const date = now.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
    const time = now.toLocaleTimeString();
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, " ");
    const location = window.lumenLocation || "Location not shared";
    const sequence = `<span class="status-live">● Live</span><span class="status-item">${date} · ${time}</span><span class="status-item">${zone}</span><span class="status-item location-item">⌖ ${location}</span><span class="status-item">${store.get("lumen-html-visits", 1)} curious reader</span>`;
    $("#status-track").innerHTML = `<div class="status-sequence">${sequence}</div><div class="status-sequence" aria-hidden="true">${sequence}</div>`;
  }

  function setupWaveLab() {
    const canvas = $("#wave-canvas");
    const context = canvas.getContext("2d");
    if (!context) return;
    const controls = { amplitude: 46, frequency: 2.2, phase: 70, speed: 1 };
    ["amplitude", "frequency", "phase", "speed"].forEach((key) => {
      $("#" + key).addEventListener("input", (event) => {
        controls[key] = Number(event.target.value);
        $("#" + key + "-value").textContent = key === "phase" ? controls[key] + "°" : key === "speed" ? controls[key].toFixed(1) + "×" : key === "frequency" ? controls[key].toFixed(1) : controls[key];
      });
    });
    function resize() {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = rect.width * ratio;
      canvas.height = rect.height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    new ResizeObserver(resize).observe(canvas);
    resize();
    let visible = true;
    let frame = 0;
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(draw);
    }, { rootMargin: "120px" });
    visibilityObserver.observe(canvas);
    function draw(time) {
      frame = 0;
      if (!visible) return;
      const styles = getComputedStyle(document.documentElement);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const line = styles.getPropertyValue("--line").trim();
      const accent = styles.getPropertyValue("--accent").trim();
      context.clearRect(0, 0, width, height);
      context.strokeStyle = line;
      context.globalAlpha = .35;
      for (let x = 0; x < width; x += 40) { context.beginPath(); context.moveTo(x, 0); context.lineTo(x, height); context.stroke(); }
      for (let y = 0; y < height; y += 40) { context.beginPath(); context.moveTo(0, y); context.lineTo(width, y); context.stroke(); }
      context.globalAlpha = 1;
      const mid = height / 2;
      const t = time * .001 * controls.speed;
      const waves = [{ color: "#536c89", offset: 0 }, { color: "#b77643", offset: controls.phase / 180 * Math.PI }];
      waves.forEach((wave) => {
        context.beginPath(); context.strokeStyle = wave.color; context.lineWidth = 2;
        for (let x = 0; x <= width; x += 2) {
          const y = mid + Math.sin(x / width * Math.PI * 2 * controls.frequency - t * 2 + wave.offset) * controls.amplitude;
          if (x === 0) context.moveTo(x, y); else context.lineTo(x, y);
        }
        context.stroke();
      });
      context.beginPath(); context.strokeStyle = accent; context.lineWidth = 3; context.shadowColor = accent; context.shadowBlur = 8;
      for (let x = 0; x <= width; x += 2) {
        const base = x / width * Math.PI * 2 * controls.frequency - t * 2;
        const y = mid + (Math.sin(base) + Math.sin(base + controls.phase / 180 * Math.PI)) * controls.amplitude * .5;
        if (x === 0) context.moveTo(x, y); else context.lineTo(x, y);
      }
      context.stroke(); context.shadowBlur = 0;
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
  }

  function observeReveals() {
    if (!("IntersectionObserver" in window)) { $$(".reveal").forEach((element) => element.classList.add("is-visible")); return; }
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); } }), { threshold: .08 });
    $$(".reveal:not(.is-visible)").forEach((element) => observer.observe(element));
  }

  function init() {
    renderHero();
    renderCards();
    renderProfile();
    renderSearch("");
    renderReflections();
    updateQuizStats();
    updateTicker();
    setInterval(updateTicker, 1000);
    setupWaveLab();
    observeReveals();

    const visits = store.get("lumen-html-visits", 0) + 1;
    store.set("lumen-html-visits", visits);
    $("#visitor-count").textContent = visits;

    $("#theme-toggle").addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      localStorage.setItem("lumen-html-theme", next);
      $("#theme-toggle").textContent = next === "dark" ? "☀" : "☾";
    });
    $("#theme-toggle").textContent = document.documentElement.dataset.theme === "dark" ? "☀" : "☾";

    $("#menu-toggle").addEventListener("click", () => $("#mobile-nav").classList.toggle("open"));
    $$("#mobile-nav a").forEach((link) => link.addEventListener("click", () => $("#mobile-nav").classList.remove("open")));
    $("#search-open").addEventListener("click", () => { renderSearch(""); openModal("search-modal"); });
    $("#search-input").addEventListener("input", (event) => renderSearch(event.target.value));
    $("#quiz-open").addEventListener("click", () => { state.quizAnswers = {}; state.quizSubmitted = false; renderQuiz(); openModal("quiz-modal"); });
    $("#back-top").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

    document.addEventListener("click", (event) => {
      const open = event.target.closest("[data-open]");
      if (open) openStory(open.dataset.open);
      const card = event.target.closest("[data-card]");
      if (card && !event.target.closest("[data-save]")) openStory(card.dataset.card);
      const save = event.target.closest("[data-save]");
      if (save) { event.stopPropagation(); toggleSave(save.dataset.save); }
      const tab = event.target.closest("[data-tab]");
      if (tab) { state.tab = tab.dataset.tab; renderTab(); }
      const gallery = event.target.closest("[data-gallery]");
      if (gallery) openGallery(Number(gallery.dataset.gallery));
      const concept = event.target.closest("[data-concept]");
      if (concept) openConcept(concept.dataset.concept);
      const searchResult = event.target.closest("[data-search-open]");
      if (searchResult) { closeModal("search-modal"); openStory(searchResult.dataset.searchOpen); }
      const close = event.target.closest("[data-close]");
      if (close) closeModal(close.dataset.close);
      const answer = event.target.closest("[data-quiz-answer]");
      if (answer) { state.quizAnswers[answer.dataset.quizAnswer] = Number(answer.dataset.option); renderQuiz(); }
      if (event.target.closest("#quiz-submit")) { state.quizSubmitted = true; renderQuiz(); }
      if (event.target.closest("#quiz-reset")) { state.quizAnswers = {}; state.quizSubmitted = false; renderQuiz(); }
      const filter = event.target.closest("[data-filter]");
      if (filter) { state.filter = filter.dataset.filter; $$(".story-filters button").forEach((button) => button.classList.toggle("active", button === filter)); renderCards(); }
      if (event.target.closest("#saved-filter")) { state.filter = "saved"; $$(".story-filters button").forEach((button) => button.classList.toggle("active", button.id === "saved-filter")); renderCards(); }
    });

    $("#gallery-prev").addEventListener("click", () => { const length = current().gallery.length; state.galleryIndex = (state.galleryIndex - 1 + length) % length; updateGallery(); });
    $("#gallery-next").addEventListener("click", () => { const length = current().gallery.length; state.galleryIndex = (state.galleryIndex + 1) % length; updateGallery(); });

    $("#reflection-message").addEventListener("input", (event) => { $("#reflection-length").textContent = event.target.value.length + "/500"; });
    $("#reflection-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const name = $("#reflection-name").value.trim();
      const message = $("#reflection-message").value.trim();
      if (name.length < 2 || message.length < 8) return;
      const entries = store.get("lumen-html-reflections", []);
      entries.unshift({ name, message, scientist: current().name, date: new Date().toISOString() });
      store.set("lumen-html-reflections", entries);
      $("#reflection-message").value = "";
      $("#reflection-length").textContent = "0/500";
      $("#reflection-message-status").textContent = "✓ Your reflection has been saved in this browser.";
      renderReflections();
      toast("Your reflection is now part of the archive.");
    });

    $$(".modal-backdrop").forEach((modal) => modal.addEventListener("click", (event) => { if (event.target === modal) closeModal(modal.id); }));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") $$(".modal-backdrop").forEach((modal) => { if (!modal.hidden) closeModal(modal.id); });
      if (event.key === "/" && !event.target.closest("input, textarea")) { event.preventDefault(); renderSearch(""); openModal("search-modal"); }
      if (!$("#gallery-modal").hidden && event.key === "ArrowRight") $("#gallery-next").click();
      if (!$("#gallery-modal").hidden && event.key === "ArrowLeft") $("#gallery-prev").click();
    });

    window.addEventListener("scroll", () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      $("#reading-progress").style.width = (max > 0 ? window.scrollY / max * 100 : 0) + "%";
    }, { passive: true });

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        window.lumenLocation = position.coords.latitude.toFixed(3) + "°, " + position.coords.longitude.toFixed(3) + "°";
        updateTicker();
      }, () => { window.lumenLocation = "Location unavailable"; updateTicker(); }, { timeout: 8000, maximumAge: 300000 });
    }

    $("#footer-sitemap").innerHTML = biographies.map((item) => `<a href="#biography" data-open="${item.id}">${item.name} ↗</a>`).join("");
  }

  if (window.jQuery) {
    jQuery(function ($) {
      $("a[href^=\"#\"]").on("click", function (event) {
        const target = $(this.getAttribute("href"));
        if (target.length) {
          event.preventDefault();
          $("html, body").stop().animate({ scrollTop: Math.max(0, target.offset().top - 88) }, 650, "swing");
        }
      });
      $(window).on("scroll", function () {
        $(".site-header").toggleClass("scrolled", $(window).scrollTop() > 20);
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
