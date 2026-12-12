/* ==========================================================================
   Cipher Engine & Cryptanalysis Toolkit
   Covers: Caesar, Monoalphabetic, Affine, Playfair, Hill (2x2)
   ========================================================================== */

const CipherEngine = (() => {
  const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const ENGLISH_FREQ = {
    E: 12.7, T: 9.1, A: 8.2, O: 7.5, I: 7.0, N: 6.7,
    S: 6.3, H: 6.1, R: 6.0, D: 4.3, L: 4.0, U: 2.8,
    C: 2.8, M: 2.4, W: 2.4, F: 2.2, G: 2.0, Y: 2.0,
    P: 1.9, B: 1.5, V: 1.0, K: 0.8, J: 0.15, X: 0.15,
    Q: 0.10, Z: 0.07
  };
  const VALID_AFFINE_A = [1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25];

  const mod = (n, m) => ((n % m) + m) % m;

  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    return b === 0 ? a : gcd(b, a % b);
  }

  function modInverse(a, m) {
    a = mod(a, m);
    for (let x = 1; x < m; x++) {
      if (mod(a * x, m) === 1) return x;
    }
    return null;
  }

  function englishScore(text) {
    const clean = text.toUpperCase().replace(/[^A-Z]/g, '');
    if (!clean.length) return 0;
    const freq = {};
    for (const ch of clean) freq[ch] = (freq[ch] || 0) + 1;
    // Chi-squared-inspired similarity (higher is better, 0..100)
    let chi = 0;
    for (const ch of ALPHA) {
      const observed = ((freq[ch] || 0) / clean.length) * 100;
      const expected = ENGLISH_FREQ[ch];
      chi += ((observed - expected) ** 2) / expected;
    }
    return Math.max(0, Math.round(100 - Math.min(chi, 100)));
  }

  function letterFrequency(text) {
    const freq = {};
    let total = 0;
    for (const ch of text.toUpperCase()) {
      if (ch >= 'A' && ch <= 'Z') {
        freq[ch] = (freq[ch] || 0) + 1;
        total++;
      }
    }
    const sorted = Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .map(([letter, count]) => ({
        letter,
        count,
        pct: total ? Number(((count / total) * 100).toFixed(1)) : 0,
        englishPct: ENGLISH_FREQ[letter] || 0
      }));
    return { total, sorted, freq };
  }

  /* ── 1. CAESAR ─────────────────────────────────────────────────────────── */
  const caesar = {
    process(text, key, decrypt = false) {
      const k = mod(parseInt(key, 10) || 0, 26);
      const dir = decrypt ? -1 : 1;
      const steps = [];
      const result = text.split('').map(ch => {
        if (!/[A-Za-z]/.test(ch)) return ch;
        const base = ch >= 'a' ? 97 : 65;
        const x = ch.charCodeAt(0) - base;
        const y = mod(x + dir * k, 26);
        const out = String.fromCharCode(y + base);
        steps.push({
          plain: ch.toUpperCase(),
          cipher: out.toUpperCase(),
          note: `(${x} ${decrypt ? '-' : '+'} ${k}) mod 26 = ${y}`
        });
        return out;
      }).join('');
      return { result, steps, key: k };
    },
    mapping(key) {
      const k = mod(parseInt(key, 10) || 0, 26);
      return ALPHA.split('').map((_, i) => ALPHA[mod(i + k, 26)]);
    },
    bruteForce(text) {
      const results = [];
      for (let k = 1; k <= 25; k++) {
        const { result } = this.process(text, k, true);
        results.push({ key: k, text: result, score: englishScore(result) });
      }
      return results.sort((a, b) => b.score - a.score);
    }
  };

  /* ── 2. MONOALPHABETIC ─────────────────────────────────────────────────── */
  const mono = {
    buildAlphabet(keyword) {
      const kw = (keyword || '').toUpperCase().replace(/[^A-Z]/g, '');
      let cipher = '';
      for (const c of kw) if (!cipher.includes(c)) cipher += c;
      for (const c of ALPHA) if (!cipher.includes(c)) cipher += c;
      return cipher;
    },
    randomKey() {
      const arr = ALPHA.split('');
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr.join('');
    },
    process(text, keyword, decrypt = false) {
      const cAlpha = this.buildAlphabet(keyword);
      const from = decrypt ? cAlpha : ALPHA;
      const to = decrypt ? ALPHA : cAlpha;
      const steps = [];
      const result = text.split('').map(ch => {
        if (!/[A-Za-z]/.test(ch)) return ch;
        const isLower = ch >= 'a';
        const idx = from.indexOf(ch.toUpperCase());
        if (idx === -1) return ch;
        const mapped = to[idx];
        steps.push({
          plain: ch.toUpperCase(),
          cipher: mapped,
          note: `index ${idx}`
        });
        return isLower ? mapped.toLowerCase() : mapped;
      }).join('');
      return { result, steps, alphabet: cAlpha.split('') };
    }
  };

  /* ── 3. AFFINE ─────────────────────────────────────────────────────────── */
  const affine = {
    validA: VALID_AFFINE_A,
    process(text, a, b, decrypt = false) {
      const aNum = parseInt(a, 10);
      const bNum = mod(parseInt(b, 10) || 0, 26);
      const inv = modInverse(aNum, 26);
      if (inv === null) {
        return { error: `Invalid key a=${aNum}: gcd(${aNum}, 26) ≠ 1`, result: '', steps: [], inv: null };
      }
      const steps = [];
      const result = text.split('').map(ch => {
        if (!/[A-Za-z]/.test(ch)) return ch;
        const isLower = ch >= 'a';
        const x = ALPHA.indexOf(ch.toUpperCase());
        const y = decrypt ? mod(inv * (x - bNum), 26) : mod(aNum * x + bNum, 26);
        const out = ALPHA[y];
        steps.push({
          plain: ch.toUpperCase(),
          cipher: out,
          note: decrypt
            ? `${inv}·(${x} - ${bNum}) mod 26 = ${y}`
            : `(${aNum}·${x} + ${bNum}) mod 26 = ${y}`
        });
        return isLower ? out.toLowerCase() : out;
      }).join('');
      return { result, steps, inv };
    },
    mapping(a, b) {
      const aNum = parseInt(a, 10);
      const bNum = mod(parseInt(b, 10) || 0, 26);
      return ALPHA.split('').map((_, i) => ALPHA[mod(aNum * i + bNum, 26)]);
    },
    bruteForce(text) {
      const results = [];
      for (const a of VALID_AFFINE_A) {
        for (let b = 0; b < 26; b++) {
          const { result } = this.process(text, a, b, true);
          results.push({ a, b, text: result, score: englishScore(result) });
        }
      }
      return results.sort((a, b) => b.score - a.score);
    }
  };

  /* ── 4. PLAYFAIR ───────────────────────────────────────────────────────── */
  const playfair = {
    buildMatrix(keyword) {
      const kw = (keyword || 'MONARCHY').toUpperCase().replace(/J/g, 'I').replace(/[^A-Z]/g, '');
      const baseAlpha = 'ABCDEFGHIKLMNOPQRSTUVWXYZ';
      let used = '';
      for (const c of kw) if (!used.includes(c)) used += c;
      const keySet = new Set(used.split(''));
      for (const c of baseAlpha) if (!used.includes(c)) used += c;
      const matrix = [];
      for (let r = 0; r < 5; r++) {
        matrix.push(used.slice(r * 5, (r + 1) * 5).split(''));
      }
      return { matrix, keySet };
    },
    findPos(matrix, ch) {
      const target = ch === 'J' ? 'I' : ch;
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          if (matrix[r][c] === target) return { r, c };
        }
      }
      return null;
    },
    preparePlaintext(text) {
      const clean = text.toUpperCase().replace(/J/g, 'I').replace(/[^A-Z]/g, '');
      let out = '';
      let i = 0;
      while (i < clean.length) {
        const a = clean[i];
        const b = clean[i + 1];
        out += a;
        if (b !== undefined) {
          if (a === b) {
            out += a === 'X' ? 'Z' : 'X';
            i += 1;
          } else {
            out += b;
            i += 2;
          }
        } else {
          i += 1;
        }
      }
      if (out.length % 2 !== 0) out += out.endsWith('X') ? 'Z' : 'X';
      return out;
    },
    process(text, keyword, decrypt = false) {
      const { matrix, keySet } = this.buildMatrix(keyword);
      const prepared = decrypt
        ? text.toUpperCase().replace(/J/g, 'I').replace(/[^A-Z]/g, '')
        : this.preparePlaintext(text);
      const dir = decrypt ? 4 : 1;
      const steps = [];
      let result = '';

      for (let i = 0; i < prepared.length; i += 2) {
        const a = prepared[i];
        const b = prepared[i + 1] || 'X';
        const pa = this.findPos(matrix, a);
        const pb = this.findPos(matrix, b);
        if (!pa || !pb) continue;
        let outA, outB, rule;
        if (pa.r === pb.r) {
          outA = matrix[pa.r][mod(pa.c + dir, 5)];
          outB = matrix[pb.r][mod(pb.c + dir, 5)];
          rule = 'Same Row';
        } else if (pa.c === pb.c) {
          outA = matrix[mod(pa.r + dir, 5)][pa.c];
          outB = matrix[mod(pb.r + dir, 5)][pb.c];
          rule = 'Same Col';
        } else {
          outA = matrix[pa.r][pb.c];
          outB = matrix[pb.r][pa.c];
          rule = 'Rectangle';
        }
        result += outA + outB;
        steps.push({ plain: a + b, cipher: outA + outB, note: rule });
      }
      return { result, steps, matrix, keySet, prepared };
    },
    digraphFrequency(text) {
      const clean = text.toUpperCase().replace(/[^A-Z]/g, '');
      const freq = {};
      let total = 0;
      for (let i = 0; i + 1 < clean.length; i += 2) {
        const dg = clean[i] + clean[i + 1];
        freq[dg] = (freq[dg] || 0) + 1;
        total++;
      }
      const sorted = Object.entries(freq)
        .sort((a, b) => b[1] - a[1])
        .map(([digraph, count]) => ({
          digraph,
          count,
          pct: total ? Number(((count / total) * 100).toFixed(1)) : 0
        }));
      return { total, sorted };
    }
  };

  /* ── 5. HILL (2x2) ─────────────────────────────────────────────────────── */
  const hill = {
    det(m) {
      return mod(m[0][0] * m[1][1] - m[0][1] * m[1][0], 26);
    },
    inverse(m) {
      const d = this.det(m);
      const di = modInverse(d, 26);
      if (di === null) return null;
      return [
        [mod(di * m[1][1], 26), mod(-di * m[0][1], 26)],
        [mod(-di * m[1][0], 26), mod(di * m[0][0], 26)]
      ];
    },
    validate(m) {
      const d = this.det(m);
      const inv = modInverse(d, 26);
      return {
        det: d,
        detInv: inv,
        valid: inv !== null,
        inverseMatrix: inv !== null ? this.inverse(m) : null
      };
    },
    process(text, matrix, decrypt = false) {
      const check = this.validate(matrix);
      if (!check.valid) {
        return { error: `Matrix not invertible mod 26 (det = ${check.det}, gcd ≠ 1).`, result: '', steps: [] };
      }
      const M = decrypt ? check.inverseMatrix : matrix;
      let clean = text.toUpperCase().replace(/[^A-Z]/g, '');
      if (!decrypt && clean.length % 2 !== 0) clean += 'X';
      const steps = [];
      let result = '';
      for (let i = 0; i + 1 < clean.length; i += 2) {
        const p0 = ALPHA.indexOf(clean[i]);
        const p1 = ALPHA.indexOf(clean[i + 1]);
        const c0 = mod(M[0][0] * p0 + M[0][1] * p1, 26);
        const c1 = mod(M[1][0] * p0 + M[1][1] * p1, 26);
        const pairOut = ALPHA[c0] + ALPHA[c1];
        result += pairOut;
        steps.push({
          plain: clean[i] + clean[i + 1],
          cipher: pairOut,
          note: `${decrypt ? 'K⁻¹' : 'K'}·[${p0},${p1}]ᵀ = [${c0},${c1}]ᵀ`
        });
      }
      return { result, steps, check };
    },
    knownPlaintextAttack(plain4, cipher4) {
      const pt = plain4.toUpperCase().replace(/[^A-Z]/g, '');
      const ct = cipher4.toUpperCase().replace(/[^A-Z]/g, '');
      if (pt.length < 4 || ct.length < 4) {
        return { error: 'Provide at least 4 letters for both known plaintext and ciphertext.' };
      }
      const P = [
        [ALPHA.indexOf(pt[0]), ALPHA.indexOf(pt[2])],
        [ALPHA.indexOf(pt[1]), ALPHA.indexOf(pt[3])]
      ];
      const C = [
        [ALPHA.indexOf(ct[0]), ALPHA.indexOf(ct[2])],
        [ALPHA.indexOf(ct[1]), ALPHA.indexOf(ct[3])]
      ];
      const Pi = this.inverse(P);
      if (!Pi) {
        return { error: `Plaintext matrix P is singular mod 26 (det = ${this.det(P)}). Try a different 4-letter pair.` };
      }
      const K = [
        [
          mod(C[0][0] * Pi[0][0] + C[0][1] * Pi[1][0], 26),
          mod(C[0][0] * Pi[0][1] + C[0][1] * Pi[1][1], 26)
        ],
        [
          mod(C[1][0] * Pi[0][0] + C[1][1] * Pi[1][0], 26),
          mod(C[1][0] * Pi[0][1] + C[1][1] * Pi[1][1], 26)
        ]
      ];
      return { K, P, C, Pi };
    }
  };

  return {
    ALPHA,
    ENGLISH_FREQ,
    mod,
    gcd,
    modInverse,
    englishScore,
    letterFrequency,
    caesar,
    mono,
    affine,
    playfair,
    hill
  };
})();
