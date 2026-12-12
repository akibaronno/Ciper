/* ==========================================================================
   Cipher Chronicles — Application Controller
   Handles routing, search/filtering, comparator, article rendering, and labs
   ========================================================================== */

(() => {
  const homeView = document.getElementById('home-view');
  const articleView = document.getElementById('article-view');
  const articlesGrid = document.getElementById('articles-grid');
  const compareGrid = document.getElementById('compare-grid');
  const refTbody = document.getElementById('reference-tbody');
  const searchInput = document.getElementById('article-search');
  const filterContainer = document.getElementById('category-filters');
  const progressBar = document.getElementById('reading-progress');
  const themeBtn = document.getElementById('theme-toggle');

  let activeCategory = 'All';
  let searchQuery = '';

  /* ── Utilities ─────────────────────────────────────────────────────────── */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function copyToClipboard(text, btn) {
    navigator.clipboard.writeText(text).catch(() => {});
    if (btn) {
      const prev = btn.textContent;
      btn.textContent = '✓ copied';
      setTimeout(() => (btn.textContent = prev), 1200);
    }
  }

  function renderAlphaViz(container, mapping) {
    if (!container) return;
    container.innerHTML = CipherEngine.ALPHA.split('')
      .map(
        (plain, i) => `
      <div class="alpha-cell">
        <div class="plain">${plain}</div>
        <div class="cipher">${mapping[i] || '?'}</div>
      </div>`
      )
      .join('');
  }

  function renderStepLog(container, steps) {
    if (!container) return;
    if (!steps || !steps.length) {
      container.innerHTML = '<div style="color:var(--muted)">Enter alphabetic text to inspect transformation steps.</div>';
      return;
    }
    const items = steps
      .slice(0, 40)
      .map(
        (s, i) => `
      <div class="step-entry">
        <span class="step-idx">[${i + 1}]</span>
        <span class="step-plain">${escapeHtml(s.plain)}</span>
        <span class="step-arrow">→</span>
        <span class="step-cipher">${escapeHtml(s.cipher)}</span>
        ${s.note ? `<span class="step-note">(${escapeHtml(s.note)})</span>` : ''}
      </div>`
      )
      .join('');
    const extra =
      steps.length > 40
        ? `<div style="color:var(--muted);font-size:.72rem;margin-top:.35rem">… and ${steps.length - 40} more steps</div>`
        : '';
    container.innerHTML = items + extra;
  }

  function renderFreqBars(sorted, maxItems = 10, showEnglish = true) {
    if (!sorted.length) {
      return '<div style="color:var(--muted);font-family:var(--mono);font-size:.78rem">No alphabetic characters found.</div>';
    }
    return sorted
      .slice(0, maxItems)
      .map(
        (item) => `
      <div class="freq-row">
        <span style="color:var(--crimson-light);width:24px;font-weight:700">${item.letter || item.digraph}</span>
        <div class="freq-bar-track">
          <div class="freq-bar-fill" style="width:${Math.min(item.pct * 4.5, 100)}%"></div>
        </div>
        <span style="color:var(--muted);width:44px;text-align:right">${item.pct}%</span>
        ${
          showEnglish && item.englishPct
            ? `<span style="color:var(--gold);width:54px;font-size:.66rem">EN:${item.englishPct}%</span>`
            : ''
        }
      </div>`
      )
      .join('');
  }

  /* ── Theme Toggle ──────────────────────────────────────────────────────── */
  function initTheme() {
    const saved = localStorage.getItem('cipher-blog-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    themeBtn.textContent = saved === 'dark' ? '☀' : '☾';

    themeBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('cipher-blog-theme', next);
      themeBtn.textContent = next === 'dark' ? '☀' : '☾';
    });
  }

  /* ── Reading Progress Bar ──────────────────────────────────────────────── */
  function initScrollProgress() {
    window.addEventListener('scroll', () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
      progressBar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    });
  }

  /* ── Home: Articles Grid ───────────────────────────────────────────────── */
  function renderArticleCards() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = BlogArticles.filter((a) => {
      const matchCat = activeCategory === 'All' || a.category === activeCategory;
      const matchQuery =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q));
      return matchCat && matchQuery;
    });

    if (!filtered.length) {
      articlesGrid.innerHTML = `
        <div class="lab-card" style="grid-column:1/-1;text-align:center;color:var(--muted)">
          No articles matched "<strong>${escapeHtml(searchQuery)}</strong>". Try clearing the filter.
        </div>`;
      return;
    }

    articlesGrid.innerHTML = filtered
      .map(
        (a) => `
      <article class="article-card" data-open-post="${a.id}" tabindex="0" role="button" aria-label="Read ${escapeHtml(a.title)}">
        <div class="card-watermark">${a.symbol}</div>
        <div>
          <div class="card-meta-row">
            <span class="card-num">${a.number}</span>
            <span class="card-cat">${a.category}</span>
            <span>${a.readTime}</span>
          </div>
          <h3>${a.title}</h3>
          <p>${a.excerpt}</p>
        </div>
        <div>
          <div class="card-specs">
            <div><span>Key Space</span><strong>${a.keySpace}</strong></div>
            <div><span>Origin</span><strong>${a.era}</strong></div>
          </div>
          <div class="card-footer">
            <span style="color:var(--muted)">${a.published}</span>
            <span class="read-more">Read &amp; Run Lab →</span>
          </div>
        </div>
      </article>`
      )
      .join('');

    articlesGrid.querySelectorAll('[data-open-post]').forEach((card) => {
      const open = () => {
        window.location.hash = `#/post/${card.dataset.openPost}`;
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  /* ── Home: Side-by-Side Live Comparator ────────────────────────────────── */
  function renderComparator() {
    const text = document.getElementById('cmp-input').value || 'CRYPTOGRAPHY LAB';
    const shift = parseInt(document.getElementById('cmp-shift').value, 10) || 3;
    const kw = document.getElementById('cmp-keyword').value || 'MONARCHY';

    const items = [
      {
        id: 'caesar',
        name: '01 · Caesar',
        keyInfo: `k = ${shift}`,
        out: CipherEngine.caesar.process(text, shift, false).result
      },
      {
        id: 'mono',
        name: '02 · Monoalphabetic',
        keyInfo: `kw = ${kw.toUpperCase().slice(0, 8)}`,
        out: CipherEngine.mono.process(text, kw, false).result
      },
      {
        id: 'affine',
        name: '03 · Affine',
        keyInfo: `a = 5, b = ${shift}`,
        out: CipherEngine.affine.process(text, 5, shift, false).result
      },
      {
        id: 'playfair',
        name: '04 · Playfair',
        keyInfo: `5×5 (${kw.toUpperCase().slice(0, 8)})`,
        out: CipherEngine.playfair.process(text, kw, false).result
      },
      {
        id: 'hill',
        name: '05 · Hill (2×2)',
        keyInfo: 'K = [[3,3],[2,5]]',
        out: CipherEngine.hill.process(text, [[3, 3], [2, 5]], false).result
      }
    ];

    compareGrid.innerHTML = items
      .map(
        (item) => `
      <div class="compare-tile">
        <div class="compare-tile-head">
          <strong>${item.name}</strong>
          <span>${escapeHtml(item.keyInfo)}</span>
        </div>
        <div class="compare-output">${escapeHtml(item.out || '—')}</div>
        <button class="compare-link" data-jump-post="${item.id}">Open deep dive &amp; lab →</button>
      </div>`
      )
      .join('');

    compareGrid.querySelectorAll('[data-jump-post]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.location.hash = `#/post/${btn.dataset.jumpPost}`;
      });
    });
  }

  /* ── Home: Reference Matrix Table ──────────────────────────────────────── */
  function renderReferenceTable() {
    const formulas = {
      caesar: 'E(x) = (x + k) mod 26',
      mono: 'Arbitrary permutation π(x)',
      affine: 'E(x) = (a·x + b) mod 26',
      playfair: '5×5 Digraph Row/Col/Rect',
      hill: 'C = K · P (mod 26)'
    };
    const attacks = {
      caesar: 'Brute Force (25 keys), Frequency',
      mono: 'Frequency & Digraph Analysis',
      affine: 'Brute Force (312 keys), 2-letter KPA',
      playfair: 'Digraph Frequency, WWII Cribs',
      hill: 'Known-Plaintext Attack (K = C·P⁻¹)'
    };

    refTbody.innerHTML = BlogArticles.map(
      (a) => `
      <tr data-ref-post="${a.id}">
        <td style="font-family:var(--mono);color:var(--gold)">${a.number}</td>
        <td><strong>${a.shortTitle}</strong></td>
        <td>${a.category}</td>
        <td><code>${formulas[a.id]}</code></td>
        <td style="font-family:var(--mono);font-size:.78rem">${a.keySpace}</td>
        <td>${attacks[a.id]}</td>
      </tr>`
    ).join('');

    refTbody.querySelectorAll('[data-ref-post]').forEach((row) => {
      row.addEventListener('click', () => {
        window.location.hash = `#/post/${row.dataset.refPost}`;
      });
    });
  }

  /* ── Article View: Lab Templates per Cipher ────────────────────────────── */
  function buildLabMarkup(id) {
    if (id === 'caesar') {
      return `
        <div class="lab-card">
          <div class="lab-card-title"><span>⚙ Interactive Caesar Cipher Lab</span><span>E(x) = (x + k) mod 26</span></div>
          <div class="interact-grid">
            <div>
              <div class="input-group">
                <label class="field-label" for="lab-c-input">Plaintext / Ciphertext</label>
                <textarea id="lab-c-input">HELLO WORLD</textarea>
              </div>
              <div class="input-group">
                <label class="field-label" for="lab-c-key">Shift Key (1–25)</label>
                <input type="number" id="lab-c-key" value="3" min="1" max="25">
              </div>
              <div class="btn-row">
                <button class="btn btn-primary" id="lab-c-enc">Encrypt ▶</button>
                <button class="btn btn-secondary" id="lab-c-dec">◀ Decrypt</button>
              </div>
            </div>
            <div>
              <div class="input-group">
                <label class="field-label">Output</label>
                <div class="output-box"><button class="copy-btn" data-copy-target="lab-c-out">copy</button><span id="lab-c-out">KHOOR ZRUOG</span></div>
              </div>
              <div class="input-group">
                <label class="field-label">Step-by-Step Trace</label>
                <div class="step-log" id="lab-c-steps"></div>
              </div>
            </div>
          </div>
          <div style="margin-top:1rem">
            <label class="field-label">Alphabet Mapping (Shift = <span id="lab-c-shift-lbl">3</span>)</label>
            <div class="alpha-visual" id="lab-c-alpha"></div>
          </div>
        </div>`;
    }

    if (id === 'mono') {
      return `
        <div class="lab-card">
          <div class="lab-card-title"><span>⚙ Interactive Monoalphabetic Lab</span><span>Keyword Permutation</span></div>
          <div class="interact-grid">
            <div>
              <div class="input-group">
                <label class="field-label" for="lab-m-key">Keyword</label>
                <input type="text" id="lab-m-key" value="CRYPTO" maxlength="26">
              </div>
              <div class="input-group">
                <label class="field-label" for="lab-m-input">Plaintext / Ciphertext</label>
                <textarea id="lab-m-input">HELLO WORLD</textarea>
              </div>
              <div class="btn-row">
                <button class="btn btn-primary" id="lab-m-enc">Encrypt ▶</button>
                <button class="btn btn-secondary" id="lab-m-dec">◀ Decrypt</button>
                <button class="btn btn-gold" id="lab-m-rand">Random Key 🎲</button>
              </div>
            </div>
            <div>
              <div class="input-group">
                <label class="field-label">Output</label>
                <div class="output-box"><button class="copy-btn" data-copy-target="lab-m-out">copy</button><span id="lab-m-out">—</span></div>
              </div>
              <div class="input-group">
                <label class="field-label">Step-by-Step Trace</label>
                <div class="step-log" id="lab-m-steps"></div>
              </div>
            </div>
          </div>
          <div style="margin-top:1rem">
            <label class="field-label">Substitution Alphabet Mapping</label>
            <div class="alpha-visual" id="lab-m-alpha"></div>
          </div>
        </div>`;
    }

    if (id === 'affine') {
      const aOpts = CipherEngine.affine.validA
        .map((v) => `<option value="${v}" ${v === 5 ? 'selected' : ''}>${v}</option>`)
        .join('');
      return `
        <div class="lab-card">
          <div class="lab-card-title"><span>⚙ Interactive Affine Cipher Lab</span><span>a⁻¹ mod 26 = <strong id="lab-af-inv">21</strong></span></div>
          <div class="interact-grid">
            <div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:.75rem">
                <div class="input-group">
                  <label class="field-label" for="lab-af-a">Key a (gcd = 1)</label>
                  <select id="lab-af-a">${aOpts}</select>
                </div>
                <div class="input-group">
                  <label class="field-label" for="lab-af-b">Key b (0–25)</label>
                  <input type="number" id="lab-af-b" value="8" min="0" max="25">
                </div>
              </div>
              <div class="input-group">
                <label class="field-label" for="lab-af-input">Plaintext / Ciphertext</label>
                <textarea id="lab-af-input">HELLO WORLD</textarea>
              </div>
              <div class="btn-row">
                <button class="btn btn-primary" id="lab-af-enc">Encrypt ▶</button>
                <button class="btn btn-secondary" id="lab-af-dec">◀ Decrypt</button>
              </div>
            </div>
            <div>
              <div class="input-group">
                <label class="field-label">Output</label>
                <div class="output-box"><button class="copy-btn" data-copy-target="lab-af-out">copy</button><span id="lab-af-out">—</span></div>
              </div>
              <div class="input-group">
                <label class="field-label">Step-by-Step Trace</label>
                <div class="step-log" id="lab-af-steps"></div>
              </div>
            </div>
          </div>
          <div style="margin-top:1rem">
            <label class="field-label">Affine Alphabet Mapping</label>
            <div class="alpha-visual" id="lab-af-alpha"></div>
          </div>
        </div>`;
    }

    if (id === 'playfair') {
      return `
        <div class="lab-card">
          <div class="lab-card-title"><span>⚙ Interactive Playfair 5×5 Lab</span><span>I / J Merged</span></div>
          <div class="interact-grid">
            <div>
              <div class="input-group">
                <label class="field-label" for="lab-pf-key">Keyword</label>
                <input type="text" id="lab-pf-key" value="MONARCHY">
              </div>
              <div class="input-group">
                <label class="field-label" for="lab-pf-input">Plaintext / Ciphertext</label>
                <textarea id="lab-pf-input">HELLO WORLD</textarea>
              </div>
              <div class="btn-row">
                <button class="btn btn-primary" id="lab-pf-enc">Encrypt ▶</button>
                <button class="btn btn-secondary" id="lab-pf-dec">◀ Decrypt</button>
              </div>
              <div style="margin-top:1.15rem">
                <label class="field-label">5×5 Key Square (Keyword Highlighted)</label>
                <div class="pf-grid" id="lab-pf-grid"></div>
              </div>
            </div>
            <div>
              <div class="input-group">
                <label class="field-label">Output</label>
                <div class="output-box"><button class="copy-btn" data-copy-target="lab-pf-out">copy</button><span id="lab-pf-out">—</span></div>
              </div>
              <div class="input-group">
                <label class="field-label">Digraph Step Trace</label>
                <div class="step-log" id="lab-pf-steps"></div>
              </div>
            </div>
          </div>
        </div>`;
    }

    return `
      <div class="lab-card">
        <div class="lab-card-title"><span>⚙ Interactive Hill 2×2 Matrix Lab</span><span>C = K · P mod 26</span></div>
        <div class="interact-grid">
          <div>
            <div class="input-group">
              <label class="field-label">Key Matrix K (2×2)</label>
              <div class="matrix-grid-inputs">
                <div><label class="field-label">k₁₁</label><input type="number" id="lab-h-11" value="3" min="0" max="25"></div>
                <div><label class="field-label">k₁₂</label><input type="number" id="lab-h-12" value="3" min="0" max="25"></div>
                <div><label class="field-label">k₂₁</label><input type="number" id="lab-h-21" value="2" min="0" max="25"></div>
                <div><label class="field-label">k₂₂</label><input type="number" id="lab-h-22" value="5" min="0" max="25"></div>
              </div>
              <div id="lab-h-valid" style="font-family:var(--mono);font-size:.75rem;margin-top:.55rem"></div>
            </div>
            <div class="input-group">
              <label class="field-label" for="lab-h-input">Plaintext / Ciphertext</label>
              <textarea id="lab-h-input">HELP</textarea>
            </div>
            <div class="btn-row">
              <button class="btn btn-primary" id="lab-h-enc">Encrypt ▶</button>
              <button class="btn btn-secondary" id="lab-h-dec">◀ Decrypt</button>
            </div>
          </div>
          <div>
            <div class="input-group">
              <label class="field-label">Output</label>
              <div class="output-box"><button class="copy-btn" data-copy-target="lab-h-out">copy</button><span id="lab-h-out">—</span></div>
            </div>
            <div class="input-group">
              <label class="field-label">Matrix K &amp; Inverse K⁻¹ mod 26</label>
              <div id="lab-h-viz" style="display:flex;flex-wrap:wrap;gap:1.25rem;align-items:center"></div>
            </div>
            <div class="input-group">
              <label class="field-label">Vector Multiplication Steps</label>
              <div class="step-log" id="lab-h-steps"></div>
            </div>
          </div>
        </div>
      </div>`;
  }

  /* ── Article View: Cryptanalysis Toolkit per Cipher ────────────────────── */
  function buildAttackMarkup(id) {
    if (id === 'caesar') {
      return `
        <div class="lab-card">
          <div class="lab-card-title"><span>🔓 Cryptanalysis Toolkit: Brute Force &amp; Frequency</span><span>25 Shifts</span></div>
          <div class="input-group">
            <label class="field-label" for="atk-c-input">Intercepted Ciphertext</label>
            <textarea id="atk-c-input">WKH TXLFN EURZQ IRA MXPSV RYHU WKH ODCB GRJ</textarea>
          </div>
          <div class="btn-row">
            <button class="btn btn-gold" id="atk-c-brute">Brute Force All 25 Keys</button>
            <button class="btn btn-secondary" id="atk-c-freq">Run Frequency Analysis</button>
          </div>
          <div id="atk-c-result" style="margin-top:1rem"></div>
        </div>`;
    }

    if (id === 'mono') {
      return `
        <div class="lab-card">
          <div class="lab-card-title"><span>🔓 Cryptanalysis Toolkit: Letter Frequency Profiler</span><span>EN Baseline</span></div>
          <div class="input-group">
            <label class="field-label" for="atk-m-input">Intercepted Monoalphabetic Ciphertext</label>
            <textarea id="atk-m-input">ZIT JXOEA WKGVF YGB PXDHL GKTK ZIT SCUN RGU</textarea>
          </div>
          <div class="btn-row">
            <button class="btn btn-gold" id="atk-m-freq">Analyse Letter Frequencies</button>
          </div>
          <div id="atk-m-result" style="margin-top:1rem"></div>
        </div>`;
    }

    if (id === 'affine') {
      return `
        <div class="lab-card">
          <div class="lab-card-title"><span>🔓 Cryptanalysis Toolkit: 312-Key Brute Force</span><span>English Chi-Score Ranked</span></div>
          <div class="input-group">
            <label class="field-label" for="atk-af-input">Intercepted Affine Ciphertext</label>
            <textarea id="atk-af-input">RCLLA OAPLX</textarea>
          </div>
          <div class="btn-row">
            <button class="btn btn-gold" id="atk-af-brute">Rank Top Candidates (312 Keys)</button>
          </div>
          <div id="atk-af-result" style="margin-top:1rem"></div>
        </div>`;
    }

    if (id === 'playfair') {
      return `
        <div class="lab-card">
          <div class="lab-card-title"><span>🔓 Cryptanalysis Toolkit: Digraph Frequency Profiler</span><span>EN Top: TH, HE, IN, ER, AN</span></div>
          <div class="input-group">
            <label class="field-label" for="atk-pf-input">Intercepted Playfair Ciphertext</label>
            <textarea id="atk-pf-input">GATLMZCLRQTXGATLMZCLRQTX</textarea>
          </div>
          <div class="btn-row">
            <button class="btn btn-gold" id="atk-pf-freq">Analyse Digraph Frequencies</button>
          </div>
          <div id="atk-pf-result" style="margin-top:1rem"></div>
        </div>`;
    }

    return `
      <div class="lab-card">
        <div class="lab-card-title"><span>🔓 Cryptanalysis Toolkit: Known-Plaintext Attack (2×2)</span><span>K = C · P⁻¹ mod 26</span></div>
        <p style="font-size:.86rem;color:var(--text-soft);margin-bottom:1rem">
          Provide 4 known plaintext letters and their corresponding 4 ciphertext letters to algebraically recover the secret 2×2 key matrix.
        </p>
        <div class="interact-grid">
          <div>
            <div class="input-group">
              <label class="field-label" for="atk-h-pt">Known Plaintext (4 letters)</label>
              <input type="text" id="atk-h-pt" value="HELP" maxlength="4">
            </div>
            <div class="input-group">
              <label class="field-label" for="atk-h-ct">Corresponding Ciphertext (4 letters)</label>
              <input type="text" id="atk-h-ct" value="HIAT" maxlength="4">
            </div>
            <div class="btn-row">
              <button class="btn btn-gold" id="atk-h-run">Recover Secret Matrix K</button>
            </div>
          </div>
          <div id="atk-h-result"></div>
        </div>
      </div>`;
  }

  /* ── Article View: Code Tabs Markup ────────────────────────────────────── */
  function buildCodeMarkup(id) {
    const langs = [
      { key: 'cpp', label: 'C++', dot: 'dot-cpp' },
      { key: 'java', label: 'Java', dot: 'dot-java' },
      { key: 'python', label: 'Python', dot: 'dot-python' },
      { key: 'js', label: 'JavaScript', dot: 'dot-js' }
    ];
    const buttons = langs
      .map(
        (l, idx) => `
      <button class="code-lang-btn ${idx === 0 ? 'active' : ''}" data-lang="${l.key}">
        <span class="lang-dot ${l.dot}"></span>${l.label}
      </button>`
      )
      .join('');
    const initial = CodeSamples.getHighlighted(id, 'cpp');

    return `
      <div class="lab-card">
        <div class="lab-card-title"><span>💻 Production-Clean Implementations</span><span>C++ · Java · Python · JS</span></div>
        <div class="code-tabs" id="article-code-tabs" data-cipher="${id}">
          <div class="code-lang-bar">${buttons}</div>
          <div class="code-block-wrap">
            <button class="copy-btn" id="code-copy-btn">copy</button>
            <pre class="code-block" id="article-code-pre">${initial.html}</pre>
          </div>
        </div>
      </div>`;
  }

  /* ── Wire Interactive Labs for Active Article ──────────────────────────── */
  function bindArticleLabs(id) {
    // Copy buttons inside output boxes
    articleView.querySelectorAll('[data-copy-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.copyTarget);
        if (target) copyToClipboard(target.textContent, btn);
      });
    });

    // Multi-language Code Tabs
    const codeTabs = document.getElementById('article-code-tabs');
    const codePre = document.getElementById('article-code-pre');
    const codeCopyBtn = document.getElementById('code-copy-btn');
    let currentLang = 'cpp';

    codeTabs.querySelectorAll('.code-lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentLang = btn.dataset.lang;
        codeTabs.querySelectorAll('.code-lang-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        codePre.innerHTML = CodeSamples.getHighlighted(id, currentLang).html;
      });
    });
    codeCopyBtn.addEventListener('click', () => {
      const raw = CodeSamples.samples[id]?.[currentLang] || '';
      copyToClipboard(raw, codeCopyBtn);
    });

    // Cipher-specific Lab & Attack bindings
    if (id === 'caesar') {
      const inp = document.getElementById('lab-c-input');
      const key = document.getElementById('lab-c-key');
      const out = document.getElementById('lab-c-out');
      const steps = document.getElementById('lab-c-steps');
      const alpha = document.getElementById('lab-c-alpha');
      const lbl = document.getElementById('lab-c-shift-lbl');

      const run = (dec = false) => {
        const k = parseInt(key.value, 10) || 0;
        lbl.textContent = CipherEngine.mod(k, 26);
        renderAlphaViz(alpha, CipherEngine.caesar.mapping(k));
        const res = CipherEngine.caesar.process(inp.value, k, dec);
        out.textContent = res.result || '—';
        renderStepLog(steps, res.steps);
      };
      document.getElementById('lab-c-enc').addEventListener('click', () => run(false));
      document.getElementById('lab-c-dec').addEventListener('click', () => run(true));
      key.addEventListener('input', () => run(false));
      run(false);

      const atkIn = document.getElementById('atk-c-input');
      const atkOut = document.getElementById('atk-c-result');
      document.getElementById('atk-c-brute').addEventListener('click', () => {
        const list = CipherEngine.caesar.bruteForce(atkIn.value);
        atkOut.innerHTML = `
          <div class="brute-list">
            ${list
              .map(
                (r, idx) =>
                  `<div class="${idx === 0 ? 'brute-row-top' : ''}">k=${String(r.key).padStart(2)} (score ${String(r.score).padStart(2)}%): ${escapeHtml(r.text)}</div>`
              )
              .join('')}
          </div>`;
      });
      document.getElementById('atk-c-freq').addEventListener('click', () => {
        const { sorted } = CipherEngine.letterFrequency(atkIn.value);
        const top = sorted[0]?.letter;
        const guess = top ? CipherEngine.mod(CipherEngine.ALPHA.indexOf(top) - 4, 26) : null;
        atkOut.innerHTML =
          renderFreqBars(sorted, 10, true) +
          (top
            ? `<div style="margin-top:.75rem;font-family:var(--mono);font-size:.78rem;color:var(--gold)">Most frequent letter: <strong>${top}</strong> → Probable shift assuming ${top}→E: <strong>k = ${guess}</strong></div>`
            : '');
      });
    }

    if (id === 'mono') {
      const key = document.getElementById('lab-m-key');
      const inp = document.getElementById('lab-m-input');
      const out = document.getElementById('lab-m-out');
      const steps = document.getElementById('lab-m-steps');
      const alpha = document.getElementById('lab-m-alpha');

      const run = (dec = false) => {
        const res = CipherEngine.mono.process(inp.value, key.value, dec);
        out.textContent = res.result || '—';
        renderStepLog(steps, res.steps);
        renderAlphaViz(alpha, res.alphabet);
      };
      document.getElementById('lab-m-enc').addEventListener('click', () => run(false));
      document.getElementById('lab-m-dec').addEventListener('click', () => run(true));
      document.getElementById('lab-m-rand').addEventListener('click', () => {
        key.value = CipherEngine.mono.randomKey();
        run(false);
      });
      key.addEventListener('input', () => run(false));
      run(false);

      document.getElementById('atk-m-freq').addEventListener('click', () => {
        const { sorted } = CipherEngine.letterFrequency(document.getElementById('atk-m-input').value);
        const engOrder = 'ETAOINSHRDLU';
        const mappingHtml = sorted
          .slice(0, 12)
          .map((item, i) => `${item.letter}→${engOrder[i] || '?'}`)
          .join(' &nbsp; ');
        document.getElementById('atk-m-result').innerHTML =
          renderFreqBars(sorted, 10, true) +
          (sorted.length
            ? `<div style="margin-top:.75rem;font-family:var(--mono);font-size:.76rem;color:var(--gold)">Suggested English frequency mapping:<div style="color:var(--crimson-light);margin-top:.25rem">${mappingHtml}</div></div>`
            : '');
      });
    }

    if (id === 'affine') {
      const aEl = document.getElementById('lab-af-a');
      const bEl = document.getElementById('lab-af-b');
      const inp = document.getElementById('lab-af-input');
      const out = document.getElementById('lab-af-out');
      const steps = document.getElementById('lab-af-steps');
      const alpha = document.getElementById('lab-af-alpha');
      const invEl = document.getElementById('lab-af-inv');

      const run = (dec = false) => {
        const a = parseInt(aEl.value, 10);
        const b = parseInt(bEl.value, 10) || 0;
        const res = CipherEngine.affine.process(inp.value, a, b, dec);
        invEl.textContent = res.inv ?? 'N/A';
        out.textContent = res.error || res.result || '—';
        renderStepLog(steps, res.steps);
        renderAlphaViz(alpha, CipherEngine.affine.mapping(a, b));
      };
      document.getElementById('lab-af-enc').addEventListener('click', () => run(false));
      document.getElementById('lab-af-dec').addEventListener('click', () => run(true));
      aEl.addEventListener('change', () => run(false));
      bEl.addEventListener('input', () => run(false));
      run(false);

      document.getElementById('atk-af-brute').addEventListener('click', () => {
        const text = document.getElementById('atk-af-input').value;
        const ranked = CipherEngine.affine.bruteForce(text).slice(0, 15);
        document.getElementById('atk-af-result').innerHTML = `
          <div class="brute-list">
            ${ranked
              .map(
                (r, idx) =>
                  `<div class="${idx === 0 ? 'brute-row-top' : ''}">a=${String(r.a).padStart(2)}, b=${String(r.b).padStart(2)} (score ${String(r.score).padStart(2)}%): ${escapeHtml(r.text)}</div>`
              )
              .join('')}
          </div>`;
      });
    }

    if (id === 'playfair') {
      const key = document.getElementById('lab-pf-key');
      const inp = document.getElementById('lab-pf-input');
      const out = document.getElementById('lab-pf-out');
      const steps = document.getElementById('lab-pf-steps');
      const gridEl = document.getElementById('lab-pf-grid');

      const renderGrid = (matrix, keySet) => {
        gridEl.innerHTML = matrix
          .flat()
          .map((ch) => `<div class="pf-cell ${keySet.has(ch) ? 'key-cell' : ''}">${ch}</div>`)
          .join('');
      };
      const run = (dec = false) => {
        const res = CipherEngine.playfair.process(inp.value, key.value, dec);
        renderGrid(res.matrix, res.keySet);
        out.textContent = res.result || '—';
        renderStepLog(steps, res.steps);
      };
      document.getElementById('lab-pf-enc').addEventListener('click', () => run(false));
      document.getElementById('lab-pf-dec').addEventListener('click', () => run(true));
      key.addEventListener('input', () => run(false));
      run(false);

      document.getElementById('atk-pf-freq').addEventListener('click', () => {
        const { sorted } = CipherEngine.playfair.digraphFrequency(document.getElementById('atk-pf-input').value);
        document.getElementById('atk-pf-result').innerHTML = renderFreqBars(sorted, 12, false);
      });
    }

    if (id === 'hill') {
      const k11 = document.getElementById('lab-h-11');
      const k12 = document.getElementById('lab-h-12');
      const k21 = document.getElementById('lab-h-21');
      const k22 = document.getElementById('lab-h-22');
      const inp = document.getElementById('lab-h-input');
      const out = document.getElementById('lab-h-out');
      const steps = document.getElementById('lab-h-steps');
      const validEl = document.getElementById('lab-h-valid');
      const vizEl = document.getElementById('lab-h-viz');

      const getM = () => [
        [parseInt(k11.value, 10) || 0, parseInt(k12.value, 10) || 0],
        [parseInt(k21.value, 10) || 0, parseInt(k22.value, 10) || 0]
      ];
      const matrixHtml = (m, label, active = false) => `
        <div>
          <div style="font-family:var(--mono);font-size:.68rem;color:var(--muted);margin-bottom:.25rem">${label}</div>
          <div class="matrix-brackets">
            <span class="matrix-bracket">[</span>
            <div class="matrix-cells">
              <div class="matrix-cell ${active ? 'active' : ''}">${m[0][0]}</div>
              <div class="matrix-cell ${active ? 'active' : ''}">${m[0][1]}</div>
              <div class="matrix-cell ${active ? 'active' : ''}">${m[1][0]}</div>
              <div class="matrix-cell ${active ? 'active' : ''}">${m[1][1]}</div>
            </div>
            <span class="matrix-bracket">]</span>
          </div>
        </div>`;

      const updateMeta = () => {
        const m = getM();
        const check = CipherEngine.hill.validate(m);
        validEl.textContent = check.valid
          ? `✓ det(K) = ${check.det}, det⁻¹ = ${check.detInv} (Invertible mod 26)`
          : `✗ det(K) = ${check.det} (Not coprime with 26 — cannot decrypt)`;
        validEl.style.color = check.valid ? 'var(--green)' : 'var(--crimson-light)';
        vizEl.innerHTML =
          matrixHtml(m, 'Key K') +
          (check.inverseMatrix ? matrixHtml(check.inverseMatrix, 'Inverse K⁻¹', true) : '');
      };

      const run = (dec = false) => {
        updateMeta();
        const res = CipherEngine.hill.process(inp.value, getM(), dec);
        out.textContent = res.error || res.result || '—';
        renderStepLog(steps, res.steps);
      };

      document.getElementById('lab-h-enc').addEventListener('click', () => run(false));
      document.getElementById('lab-h-dec').addEventListener('click', () => run(true));
      [k11, k12, k21, k22].forEach((el) => el.addEventListener('input', () => run(false)));
      run(false);

      document.getElementById('atk-h-run').addEventListener('click', () => {
        const pt = document.getElementById('atk-h-pt').value;
        const ct = document.getElementById('atk-h-ct').value;
        const res = CipherEngine.hill.knownPlaintextAttack(pt, ct);
        const box = document.getElementById('atk-h-result');
        if (res.error) {
          box.innerHTML = `<div style="color:var(--crimson-light);font-family:var(--mono);font-size:.8rem">${escapeHtml(res.error)}</div>`;
          return;
        }
        box.innerHTML =
          matrixHtml(res.K, 'Recovered Secret Matrix K = C · P⁻¹ mod 26', true) +
          `<div style="color:var(--muted);font-family:var(--mono);font-size:.72rem;margin-top:.5rem">Try plugging [[${res.K[0][0]},${res.K[0][1]}],[${res.K[1][0]},${res.K[1][1]}]] into the lab above to verify!</div>`;
      });
    }
  }

  /* ── Render Full Article Reader ────────────────────────────────────────── */
  function openArticle(id) {
    const idx = BlogArticles.findIndex((a) => a.id === id);
    if (idx === -1) {
      showHome();
      return;
    }
    const article = BlogArticles[idx];
    const prev = BlogArticles[idx - 1] || null;
    const next = BlogArticles[idx + 1] || null;

    const tocItems = [
      ...article.sections.map((s) => `<li><a href="#sec-${s.id}">${s.heading}</a></li>`),
      `<li><a href="#sec-lab">Interactive Cipher Lab</a></li>`,
      `<li><a href="#sec-attack">Cryptanalysis Toolkit</a></li>`,
      `<li><a href="#sec-code">Code Implementations</a></li>`,
      `<li><a href="#sec-takeaways">Key Takeaways</a></li>`
    ].join('');

    const sectionsHtml = article.sections
      .map(
        (s) => `
      <section class="prose-section" id="sec-${s.id}">
        <h2>${s.heading}</h2>
        ${s.body}
      </section>`
      )
      .join('');

    articleView.innerHTML = `
      <div class="article-topbar">
        <button class="back-btn" id="back-to-blog">← Back to All Articles</button>
        <span style="font-family:var(--mono);font-size:.74rem;color:var(--muted)">By <strong style="color:var(--text)">Farhad Ali Akib</strong> (IT23035) &nbsp;·&nbsp; ${article.published} &nbsp;·&nbsp; ${article.readTime}</span>
      </div>

      <div class="article-layout">
        <aside class="toc-sidebar" aria-label="Table of contents">
          <div class="toc-title">On This Page</div>
          <ul class="toc-list">${tocItems}</ul>
        </aside>

        <article>
          <header class="article-hero">
            <div class="article-hero-symbol">${article.symbol}</div>
            <div class="section-eyebrow">Essay ${article.number} · ${article.category}</div>
            <h1>${article.title}</h1>
            <p class="subtitle">${article.subtitle}</p>
            <div class="info-pills">
              <span class="pill pill-gold">Key Space: ${article.keySpace}</span>
              <span class="pill pill-red">Security: ${article.security}</span>
              <span class="pill pill-green">Origin: ${article.era}</span>
            </div>
          </header>

          ${sectionsHtml}

          <section class="prose-section" id="sec-lab">
            <h2>Interactive Cipher Lab</h2>
            ${buildLabMarkup(article.id)}
          </section>

          <section class="prose-section" id="sec-attack">
            <h2>Hands-On Cryptanalysis</h2>
            ${buildAttackMarkup(article.id)}
          </section>

          <section class="prose-section" id="sec-code">
            <h2>Implementations in C++, Java, Python &amp; JavaScript</h2>
            ${buildCodeMarkup(article.id)}
          </section>

          <section class="takeaways-box" id="sec-takeaways">
            <h3>Key Takeaways</h3>
            <ul class="editorial-list" style="margin-bottom:0">
              ${article.takeaways.map((t) => `<li>${t}</li>`).join('')}
            </ul>
          </section>

          <nav class="article-nav-footer" aria-label="Adjacent articles">
            ${
              prev
                ? `<button class="article-nav-card" data-goto="${prev.id}"><span>← Previous Essay</span><strong>${prev.number} · ${prev.shortTitle}</strong></button>`
                : '<div></div>'
            }
            ${
              next
                ? `<button class="article-nav-card next" data-goto="${next.id}"><span>Next Essay →</span><strong>${next.number} · ${next.shortTitle}</strong></button>`
                : '<div></div>'
            }
          </nav>
        </article>
      </div>`;

    homeView.classList.add('view-hidden');
    articleView.classList.remove('view-hidden');
    window.scrollTo({ top: 0, behavior: 'instant' });

    document.getElementById('back-to-blog').addEventListener('click', () => {
      window.location.hash = '#/';
    });
    articleView.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.location.hash = `#/post/${btn.dataset.goto}`;
      });
    });

    // Smooth-scroll TOC links without breaking hash router
    articleView.querySelectorAll('.toc-list a').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(link.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      });
    });

    bindArticleLabs(article.id);
  }

  function showHome(scrollTarget = null) {
    articleView.classList.add('view-hidden');
    homeView.classList.remove('view-hidden');
    if (scrollTarget) {
      const el = document.getElementById(scrollTarget);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  /* ── Router ────────────────────────────────────────────────────────────── */
  function handleRoute() {
    const hash = window.location.hash || '#/';
    if (hash.startsWith('#/post/')) {
      const postId = hash.replace('#/post/', '').trim();
      openArticle(postId);
      return;
    }
    if (hash === '#compare') {
      showHome('compare');
      return;
    }
    if (hash === '#reference') {
      showHome('reference');
      return;
    }
    showHome();
  }

  /* ── Init ──────────────────────────────────────────────────────────────── */
  function init() {
    initTheme();
    initScrollProgress();
    renderArticleCards();
    renderComparator();
    renderReferenceTable();

    filterContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-pill');
      if (!btn) return;
      activeCategory = btn.dataset.category;
      filterContainer.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      renderArticleCards();
    });

    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderArticleCards();
    });

    ['cmp-input', 'cmp-shift', 'cmp-keyword'].forEach((id) => {
      document.getElementById(id).addEventListener('input', renderComparator);
    });

    window.addEventListener('hashchange', handleRoute);
    handleRoute();
  }

  init();
})();
