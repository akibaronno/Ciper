/* ==========================================================================
   Editorial Blog Articles Data
   ICT 4105 · Cryptography & Cyber Law · Dept. of ICT, MBSTU
   ========================================================================== */

const BlogArticles = [
  {
    id: 'caesar',
    number: '01',
    symbol: 'A→D',
    title: 'The Caesar Cipher: Shifting the Roman Alphabet',
    shortTitle: 'Caesar Cipher',
    subtitle: 'How a 3-letter shift protected Roman legions — and why it collapses in microseconds today.',
    category: 'Substitution',
    tags: ['Monoalphabetic', 'Modular Arithmetic', 'Brute Force'],
    era: '~58 BC',
    keySpace: '25 keys',
    security: 'Trivial to break',
    readTime: '5 min read',
    published: 'ICT 4105 · Module 01',
    excerpt: 'Explore the oldest documented substitution cipher, its modular arithmetic foundation over Z₂₆, and how Al-Kindi’s frequency analysis shattered it forever.',
    sections: [
      {
        id: 'overview',
        heading: 'Origins & Core Mechanism',
        body: `
          <p>Named after Julius Caesar — who, according to Suetonius, protected military dispatches by replacing each letter with one three places further down the alphabet — the <strong>Caesar Cipher</strong> is the archetype of monoalphabetic substitution.</p>
          <p>Every plaintext letter is mapped to an integer in <code>Z₂₆</code> (<code>A = 0, B = 1, …, Z = 25</code>), shifted by a fixed key <code>k</code>, and wrapped around modulo 26.</p>
          <div class="formula-grid">
            <div class="formula-box">
              <span class="formula-label">Encryption</span>
              <code>E(x) = (x + k) mod 26</code>
            </div>
            <div class="formula-box">
              <span class="formula-label">Decryption</span>
              <code>D(x) = (x − k + 26) mod 26</code>
            </div>
          </div>
          <div class="callout callout-gold">
            <strong>Worked Example (k = 3):</strong><br>
            Plaintext <code>HELLO</code> → H(7)+3 = <code>K</code>, E(4)+3 = <code>H</code>, L(11)+3 = <code>O</code>, L(11)+3 = <code>O</code>, O(14)+3 = <code>R</code> → Ciphertext <code>KHOOR</code>.
          </div>
        `
      },
      {
        id: 'walkthrough',
        heading: 'Step-by-Step Encryption Pipeline',
        body: `
          <ol class="editorial-list">
            <li><strong>Encode:</strong> Map each alphabetic character to its 0-based index (<code>A = 0 … Z = 25</code>).</li>
            <li><strong>Shift:</strong> Add the secret shift key <em>k</em> (for encryption) or subtract <em>k</em> (for decryption).</li>
            <li><strong>Wrap:</strong> Apply modulo 26 so shifts past <code>Z</code> wrap cleanly back to <code>A</code>.</li>
            <li><strong>Decode:</strong> Convert the resulting integer back to a letter, typically leaving spaces and punctuation intact.</li>
          </ol>
        `
      },
      {
        id: 'cryptanalysis',
        heading: 'Cryptanalysis: Why It Breaks Immediately',
        body: `
          <p>Despite its historical charm, the Caesar cipher offers zero modern security for two fundamental reasons:</p>
          <ul class="editorial-list">
            <li><strong>Exhaustive Key Search (Brute Force):</strong> There are only <strong>25</strong> non-trivial shifts. Testing all 25 takes seconds by hand and microseconds in code.</li>
            <li><strong>Preserved Frequency Profile:</strong> Because every instance of <code>E</code> (~12.7% in English) maps to the exact same ciphertext letter, the most frequent ciphertext letter almost immediately reveals <code>k</code>.</li>
            <li><strong>Zero Diffusion:</strong> Learning a single plaintext–ciphertext letter pair exposes the entire key for every other letter.</li>
          </ul>
          <div class="callout callout-crimson">
            <strong>Historical Milestone — Al-Kindi (~9th Century):</strong> Arab polymath Abu Yusuf Ya'qub ibn Ishaq al-Kindi authored <em>A Manuscript on Deciphering Cryptographic Messages</em>, formally inventing statistical frequency analysis and ending the era of simple substitution security.
          </div>
        `
      }
    ],
    takeaways: [
      'Key space is only 25 — trivially broken by brute force.',
      'Special case of the Affine Cipher where a = 1.',
      'Preserves word lengths, double letters, and single-letter frequencies.'
    ]
  },

  {
    id: 'mono',
    number: '02',
    symbol: 'A↔Q',
    title: 'Monoalphabetic Substitution: The Illusion of 26! Keys',
    shortTitle: 'Monoalphabetic Cipher',
    subtitle: 'Over 400 septillion possible keys — yet still defeated in minutes by statistical language patterns.',
    category: 'Substitution',
    tags: ['Permutation', 'Frequency Analysis', 'Keyword'],
    era: 'Antiquity – 15th c.',
    keySpace: '26! ≈ 4×10²⁶',
    security: 'Weak (Statistical)',
    readTime: '6 min read',
    published: 'ICT 4105 · Module 02',
    excerpt: 'Why an astronomically large key space is not enough when a cipher leaves the statistical fingerprint of English completely intact.',
    sections: [
      {
        id: 'overview',
        heading: 'Beyond Fixed Shifts: Arbitrary Permutations',
        body: `
          <p>If Caesar fails because 25 keys are too few, the natural upgrade is to allow <strong>any permutation of the 26-letter alphabet</strong> as the key. Each plaintext letter is still replaced by a fixed ciphertext letter, but the mapping no longer follows a uniform shift.</p>
          <div class="formula-box">
            <span class="formula-label">Example Permutation Table</span>
            <code>Plain : A B C D E F G H I J K L M N O P Q R S T U V W X Y Z</code><br>
            <code>Cipher: Q W E R T Y U I O P A S D F G H J K L Z X C V B N M</code>
          </div>
          <p>With <code>26! ≈ 4.03 × 10²⁶</code> possible keys, brute force is completely infeasible even for modern supercomputers. Yet cryptanalysts break it routinely.</p>
        `
      },
      {
        id: 'walkthrough',
        heading: 'Keyword-Based Alphabet Construction',
        body: `
          <p>Memorising a random 26-letter string is error-prone. Historically, operators derived the cipher alphabet from a memorable keyword:</p>
          <ol class="editorial-list">
            <li>Write down the keyword while stripping duplicate letters.</li>
            <li>Append all remaining unused letters of the English alphabet in alphabetical order.</li>
          </ol>
          <div class="formula-box">
            <span class="formula-label">Keyword = "CRYPTO"</span>
            <code>Unique Keyword : C R Y P T O</code><br>
            <code>Cipher Alphabet: C R Y P T O A B D E F G H I J K L M N Q S U V W X Z</code>
          </div>
        `
      },
      {
        id: 'cryptanalysis',
        heading: 'Cryptanalysis: Frequency, Digraphs & Patterns',
        body: `
          <p>Key space alone never guarantees security. Because the substitution is 1-to-1 and static across the entire message, the <strong>statistical structure of the plaintext language survives untouched</strong>:</p>
          <ul class="editorial-list">
            <li><strong>Monograph Frequencies:</strong> Match the most common ciphertext symbols against English’s signature order: <code>E, T, A, O, I, N, S, H, R, D, L, U</code>.</li>
            <li><strong>Digraphs & Trigraphs:</strong> High-frequency pairs (<code>TH, HE, IN, ER, AN</code>) and triplets (<code>THE, AND, ING</code>) rapidly lock in adjacent letters.</li>
            <li><strong>Word Pattern Matching:</strong> Single-letter words must be <code>A</code> or <code>I</code>; repeated-letter patterns like <code>THAT</code> or <code>PEOPLE</code> narrow candidates dramatically.</li>
          </ul>
          <div class="callout callout-gold">
            <strong>Practical Threshold:</strong> With roughly 100+ characters of ciphertext, a skilled analyst can crack a monoalphabetic cipher by hand in minutes — and automated hill-climbing solvers do it in milliseconds.
          </div>
        `
      }
    ],
    takeaways: [
      'A massive key space (26!) does not prevent statistical cryptanalysis.',
      'Keyword generation makes keys human-memorable at the cost of predictable tail letters.',
      'Defending against frequency analysis requires polyalphabetic or polygraphic ciphers.'
    ]
  },

  {
    id: 'affine',
    number: '03',
    symbol: 'ax+b',
    title: 'The Affine Cipher: Linear Transformations Over Z₂₆',
    shortTitle: 'Affine Cipher',
    subtitle: 'Combining modular multiplication and addition — and why coprimality with 26 is non-negotiable.',
    category: 'Mathematical',
    tags: ['Modular Inverse', 'Number Theory', 'Z₂₆'],
    era: 'Classical Math',
    keySpace: '312 keys (12 × 26)',
    security: 'Trivial (312 keys / KPA)',
    readTime: '6 min read',
    published: 'ICT 4105 · Module 03',
    excerpt: 'Dive into the number theory behind E(x) = (ax + b) mod 26, modular multiplicative inverses, and how just two known letters completely expose both keys.',
    sections: [
      {
        id: 'overview',
        heading: 'Two Keys, One Linear Equation',
        body: `
          <p>The <strong>Affine Cipher</strong> upgrades the Caesar cipher by introducing a multiplicative factor <code>a</code> alongside the additive shift <code>b</code>. In fact, Caesar is simply the Affine cipher with <code>a = 1</code>, while the ancient Atbash cipher is <code>a = 25, b = 25</code>.</p>
          <div class="formula-grid">
            <div class="formula-box">
              <span class="formula-label">Encryption</span>
              <code>E(x) = (a · x + b) mod 26</code>
            </div>
            <div class="formula-box">
              <span class="formula-label">Decryption</span>
              <code>D(y) = a⁻¹ · (y − b) mod 26</code>
            </div>
          </div>
          <p>For decryption to be uniquely possible, the function must be a <strong>bijection</strong> on <code>Z₂₆</code>. This holds if and only if <code>gcd(a, 26) = 1</code> — meaning <code>a</code> is coprime with 26 (odd and not 13). There are exactly <code>φ(26) = 12</code> valid choices for <code>a</code>.</p>
        `
      },
      {
        id: 'walkthrough',
        heading: 'Modular Multiplicative Inverses mod 26',
        body: `
          <p>To invert multiplication by <code>a</code> modulo 26, we need <code>a⁻¹</code> such that <code>a · a⁻¹ ≡ 1 (mod 26)</code>:</p>
          <div class="inverse-table-grid">
            <span><strong>1</strong> ↔ 1</span><span><strong>3</strong> ↔ 9</span><span><strong>5</strong> ↔ 21</span><span><strong>7</strong> ↔ 15</span>
            <span><strong>9</strong> ↔ 3</span><span><strong>11</strong> ↔ 19</span><span><strong>15</strong> ↔ 7</span><span><strong>17</strong> ↔ 23</span>
            <span><strong>19</strong> ↔ 11</span><span><strong>21</strong> ↔ 5</span><span><strong>23</strong> ↔ 17</span><span><strong>25</strong> ↔ 25</span>
          </div>
          <div class="callout callout-gold">
            <strong>Worked Example (a = 5, b = 8):</strong><br>
            <code>A(0)</code> → (5·0 + 8) mod 26 = 8 → <code>I</code>.<br>
            <code>B(1)</code> → (5·1 + 8) mod 26 = 13 → <code>N</code>.<br>
            To decrypt <code>N(13)</code> using <code>5⁻¹ = 21</code>: <code>21 · (13 − 8) mod 26 = 105 mod 26 = 1 → B</code>.
          </div>
        `
      },
      {
        id: 'cryptanalysis',
        heading: 'Cryptanalysis: 312 Keys & Two-Letter Algebra',
        body: `
          <ul class="editorial-list">
            <li><strong>Brute Force:</strong> Only <code>12 × 26 = 312</code> total keys exist (311 non-trivial). Exhaustive search finishes in a fraction of a millisecond.</li>
            <li><strong>Known-Plaintext Attack (KPA):</strong> Knowing just <strong>two</strong> plaintext–ciphertext pairs <code>(x₁, y₁)</code> and <code>(x₂, y₂)</code> yields a linear system:
              <div class="formula-box" style="margin-top:.6rem">
                <code>y₁ − y₂ ≡ a · (x₁ − x₂) (mod 26)</code><br>
                <code>b ≡ y₁ − a · x₁ (mod 26)</code>
              </div>
            </li>
            <li><strong>Frequency Analysis:</strong> Because it remains monoalphabetic, guessing the two most frequent ciphertext letters as <code>E(4)</code> and <code>T(19)</code> immediately solves for <code>(a, b)</code>.</li>
          </ul>
        `
      }
    ],
    takeaways: [
      'gcd(a, 26) = 1 is mandatory so encryption is one-to-one and invertible.',
      'Generalises both Caesar (a = 1) and Atbash (a = 25, b = 25).',
      'Vulnerable to 312-key brute force, frequency analysis, and 2-letter KPA.'
    ]
  },

  {
    id: 'playfair',
    number: '04',
    symbol: '5×5',
    title: 'The Playfair Cipher: Digraph Grids & Victorian Warfare',
    shortTitle: 'Playfair Cipher',
    subtitle: 'Encrypting pairs of letters on a 5×5 square to flatten single-letter frequencies.',
    category: 'Polygraphic',
    tags: ['Digraph', '5×5 Matrix', 'Cribs'],
    era: '1854 (Wheatstone)',
    keySpace: '25! ≈ 1.55×10²⁵',
    security: 'Moderate (Classical)',
    readTime: '7 min read',
    published: 'ICT 4105 · Module 04',
    excerpt: 'Invented by Charles Wheatstone and championed by Lord Playfair, this 5×5 digraph cipher served in the Boer War and both World Wars before yielding to digraph analysis.',
    sections: [
      {
        id: 'overview',
        heading: 'Breaking the Monograph Bottleneck',
        body: `
          <p>Invented in 1854 by Sir Charles Wheatstone and popularized by Lord Lyon Playfair, the <strong>Playfair Cipher</strong> was the first practical <strong>digraph substitution cipher</strong>. Instead of encrypting one letter at a time, it encrypts <strong>pairs of letters</strong> simultaneously using a 5×5 keyword square.</p>
          <p>Because the English alphabet has 26 letters and a 5×5 grid holds 25, <code>I</code> and <code>J</code> are traditionally merged into a single cell. Moving from 26 monographs to <code>25 × 25 = 625</code> possible digraphs flattens single-letter frequency distributions dramatically.</p>
        `
      },
      {
        id: 'walkthrough',
        heading: 'Key Square, Plaintext Prep & The Three Rules',
        body: `
          <p><strong>1. Prepare the Plaintext:</strong> Uppercase all letters, replace <code>J → I</code>, strip non-letters, and split into pairs. If a pair contains duplicate letters (e.g., <code>LL</code> in <code>HELLO</code>), insert filler <code>X</code> between them (<code>HE LX LO</code>). If the final character is alone, pad with <code>X</code>.</p>
          <p><strong>2. Apply the Geometric Rules on the 5×5 Grid:</strong></p>
          <div class="formula-grid">
            <div class="formula-box">
              <span class="formula-label">Rule 1 · Same Row</span>
              <code>Shift right (+1 mod 5)</code><br>
              <small>Decrypt: shift left (−1 mod 5)</small>
            </div>
            <div class="formula-box">
              <span class="formula-label">Rule 2 · Same Column</span>
              <code>Shift down (+1 mod 5)</code><br>
              <small>Decrypt: shift up (−1 mod 5)</small>
            </div>
            <div class="formula-box">
              <span class="formula-label">Rule 3 · Rectangle</span>
              <code>Swap columns (same row)</code><br>
              <small>Decrypt: identical (self-inverse)</small>
            </div>
          </div>
        `
      },
      {
        id: 'cryptanalysis',
        heading: 'Cryptanalysis: Digraph Frequencies & WWII Cribs',
        body: `
          <p>Playfair resisted casual pencil-and-paper attacks long enough to be used by British forces in the Boer War and tactical units in WWI and WWII. However, it has structural leaks:</p>
          <ul class="editorial-list">
            <li><strong>No Self-Encryption:</strong> A letter can never encrypt to itself, and a digraph <code>AB</code> always encrypts to the exact reverse of <code>BA</code>.</li>
            <li><strong>Digraph Frequency Analysis:</strong> With ~200+ characters of ciphertext, common English digraphs (<code>TH, HE, IN, ER, AN</code>) emerge clearly.</li>
            <li><strong>Cribs (Expected Plaintext):</strong> Intercepted military messages often contained predictable phrases like <code>WEATHER</code> or <code>NOTHING TO REPORT</code>, allowing analysts to reconstruct the 5×5 square piece by piece.</li>
          </ul>
        `
      }
    ],
    takeaways: [
      'Encrypts 2 letters at a time, defeating naive single-letter frequency analysis.',
      'Rectangle rule is self-inverse; row and column rules reverse direction on decryption.',
      'Vulnerable to digraph frequency analysis, cribs, and simulated-annealing solvers.'
    ]
  },

  {
    id: 'hill',
    number: '05',
    symbol: '[K]',
    title: 'The Hill Cipher: Linear Algebra Meets Cryptography',
    shortTitle: 'Hill Cipher',
    subtitle: 'Encrypting n-letter vectors with invertible matrices over Z₂₆ — and the fatal flaw of linearity.',
    category: 'Polygraphic',
    tags: ['Linear Algebra', 'Matrices', 'Known-Plaintext Attack'],
    era: '1929 (Lester Hill)',
    keySpace: 'n×n Invertible Matrices',
    security: 'Broken by KPA',
    readTime: '7 min read',
    published: 'ICT 4105 · Module 05',
    excerpt: 'Lester S. Hill brought matrix multiplication into cryptography in 1929. Learn how modular matrix inversion works and why 4 known letters completely break a 2×2 Hill cipher.',
    sections: [
      {
        id: 'overview',
        heading: 'Matrix Multiplication Modulo 26',
        body: `
          <p>Invented by mathematician Lester S. Hill in 1929, the <strong>Hill Cipher</strong> was the first polygraphic cipher capable of operating on arbitrary block sizes <code>n</code> using linear algebra. A block of <code>n</code> plaintext letters is treated as a column vector <code>P</code> and multiplied by an <code>n × n</code> key matrix <code>K</code> modulo 26.</p>
          <div class="formula-grid">
            <div class="formula-box">
              <span class="formula-label">Encryption (2×2)</span>
              <code>C = K · P (mod 26)</code>
            </div>
            <div class="formula-box">
              <span class="formula-label">Decryption (2×2)</span>
              <code>P = K⁻¹ · C (mod 26)</code>
            </div>
          </div>
          <p>Because each ciphertext letter is a linear combination of <em>all</em> letters in its block, Hill cipher achieves genuine <strong>diffusion</strong> — a concept Claude Shannon would later formalize as a pillar of modern block ciphers.</p>
        `
      },
      {
        id: 'walkthrough',
        heading: 'Invertibility & Matrix Inversion Over Z₂₆',
        body: `
          <p>Not every matrix is a valid Hill key. Just as the Affine cipher requires <code>gcd(a, 26) = 1</code>, the Hill cipher requires the <strong>determinant</strong> of <code>K</code> to be coprime with 26:</p>
          <div class="formula-box">
            <span class="formula-label">2×2 Modular Matrix Inverse</span>
            <code>det(K) = (k₁₁·k₂₂ − k₁₂·k₂₁) mod 26</code><br>
            <code>K⁻¹ = det(K)⁻¹ · [[ k₂₂, −k₁₂ ], [ −k₂₁, k₁₁ ]] (mod 26)</code>
          </div>
          <div class="callout callout-gold">
            <strong>Worked Example:</strong> With <code>K = [[3, 3], [2, 5]]</code>, <code>det(K) = (3·5 − 3·2) = 9</code>, and since <code>gcd(9, 26) = 1</code> with <code>9⁻¹ ≡ 3 (mod 26)</code>, the inverse is <code>K⁻¹ = [[15, 17], [20, 9]]</code>. Encrypting <code>HELP</code> produces <code>HIAT</code>, and multiplying <code>HIAT</code> by <code>K⁻¹</code> recovers <code>HELP</code>.
          </div>
        `
      },
      {
        id: 'cryptanalysis',
        heading: 'Cryptanalysis: The Fatal Weakness of Linearity',
        body: `
          <p>While Hill resists ciphertext-only frequency analysis far better than monoalphabetic ciphers, its pure linearity makes it completely vulnerable to a <strong>Known-Plaintext Attack (KPA)</strong>:</p>
          <ul class="editorial-list">
            <li><strong>Recovering K Directly:</strong> Knowing just <code>n²</code> plaintext–ciphertext pairs (only <strong>4 letters</strong> for a 2×2 key!) lets an attacker pack them into matrices <code>P</code> and <code>C</code> and compute:
              <div class="formula-box" style="margin-top:.6rem">
                <code>K = C · P⁻¹ (mod 26)</code>
              </div>
            </li>
            <li><strong>Chosen-Plaintext Attack:</strong> Encrypting basis vectors like <code>BA</code> (<code>[1, 0]ᵀ</code>) and <code>AB</code> (<code>[0, 1]ᵀ</code>) literally prints out the columns of <code>K</code>.</li>
            <li><strong>Lesson for Modern Crypto:</strong> Linear diffusion (like Hill or AES MixColumns) must always be combined with <em>non-linear</em> substitution (like S-Boxes) to resist algebraic attacks.</li>
          </ul>
        `
      }
    ],
    takeaways: [
      'First practical polygraphic cipher built on linear algebra over Z₂₆.',
      'Key matrix K is valid if and only if gcd(det(K), 26) = 1.',
      'Completely broken by a Known-Plaintext Attack with just n² known characters.'
    ]
  }
];
