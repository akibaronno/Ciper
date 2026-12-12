/* ==========================================================================
   Multi-Language Code Implementations (C++, Java, Python, JavaScript)
   for all 5 classical ciphers + lightweight syntax highlighter
   ========================================================================== */

const CodeSamples = (() => {
  const escapeHtml = (str) =>
    str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function highlight(code, lang) {
    const escaped = escapeHtml(code);
    // Tokenize comments, strings, numbers, keywords cleanly without overlapping spans
    const commentPat = lang === 'python' ? '(#[^\\n]*)' : '(\\/\\/[^\\n]*)';
    const stringPat = '("([^"\\\\]|\\\\.)*"|\'([^\'\\\\]|\\\\.)*\'|`([^`\\\\]|\\\\.)*`)';
    const kwList = {
      cpp: 'include|using|namespace|const|return|for|if|else|while|int|char|void|bool|string|vector|auto',
      java: 'public|private|static|class|return|for|if|else|while|int|char|void|boolean|new|import|final|String|StringBuilder|Character|System',
      python: 'def|return|for|if|elif|else|while|in|not|and|or|import|from|as|class|True|False|None|range|len|int|str|set|list|chr|ord|print',
      js: 'function|const|let|var|return|for|if|else|while|of|in|new|true|false|null|String|Set|Array|Math|console'
    }[lang] || '';
    const regex = new RegExp(
      `${commentPat}|${stringPat}|\\b(${kwList})\\b|\\b(\\d+)\\b`,
      'g'
    );

    return escaped.replace(regex, (match, comment, str, _s1, _s2, _s3, kw, num) => {
      if (comment) return `<span class="cc">${comment}</span>`;
      if (str) return `<span class="cs">${str}</span>`;
      if (kw) return `<span class="ck">${kw}</span>`;
      if (num) return `<span class="cn">${num}</span>`;
      return match;
    });
  }

  const samples = {
    caesar: {
      cpp: `// Caesar Cipher — C++17
#include <iostream>
#include <string>
using namespace std;

string caesarEncrypt(const string& text, int key) {
    string result = text;
    key = ((key % 26) + 26) % 26;
    for (char& ch : result) {
        if (isupper(ch))      ch = char(((ch - 'A' + key) % 26) + 'A');
        else if (islower(ch)) ch = char(((ch - 'a' + key) % 26) + 'a');
    }
    return result;
}

string caesarDecrypt(const string& text, int key) {
    return caesarEncrypt(text, 26 - key);
}

int main() {
    string plain = "Hello World";
    int key = 3;
    string cipher = caesarEncrypt(plain, key);
    cout << "Ciphertext: " << cipher << endl;
    cout << "Decrypted : " << caesarDecrypt(cipher, key) << endl;
    return 0;
}`,
      java: `// Caesar Cipher — Java
public class CaesarCipher {
    public static String encrypt(String text, int key) {
        key = ((key % 26) + 26) % 26;
        StringBuilder sb = new StringBuilder();
        for (char ch : text.toCharArray()) {
            if (Character.isUpperCase(ch))
                sb.append((char) (((ch - 'A' + key) % 26) + 'A'));
            else if (Character.isLowerCase(ch))
                sb.append((char) (((ch - 'a' + key) % 26) + 'a'));
            else
                sb.append(ch);
        }
        return sb.toString();
    }

    public static String decrypt(String text, int key) {
        return encrypt(text, 26 - key);
    }

    public static void main(String[] args) {
        String cipher = encrypt("Hello World", 3);
        System.out.println("Ciphertext: " + cipher);
        System.out.println("Decrypted : " + decrypt(cipher, 3));
    }
}`,
      python: `# Caesar Cipher — Python 3

def caesar_encrypt(text: str, key: int) -> str:
    key = key % 26
    result = []
    for ch in text:
        if ch.isupper():
            result.append(chr((ord(ch) - ord('A') + key) % 26 + ord('A')))
        elif ch.islower():
            result.append(chr((ord(ch) - ord('a') + key) % 26 + ord('a')))
        else:
            result.append(ch)
    return ''.join(result)

def caesar_decrypt(text: str, key: int) -> str:
    return caesar_encrypt(text, 26 - key)

if __name__ == "__main__":
    cipher = caesar_encrypt("Hello World", 3)
    print("Ciphertext:", cipher)
    print("Decrypted :", caesar_decrypt(cipher, 3))`,
      js: `// Caesar Cipher — JavaScript (ES6+)
function caesarEncrypt(text, key) {
    key = ((key % 26) + 26) % 26;
    return text.split('').map(ch => {
        if (/[A-Z]/.test(ch))
            return String.fromCharCode((ch.charCodeAt(0) - 65 + key) % 26 + 65);
        if (/[a-z]/.test(ch))
            return String.fromCharCode((ch.charCodeAt(0) - 97 + key) % 26 + 97);
        return ch;
    }).join('');
}

function caesarDecrypt(text, key) {
    return caesarEncrypt(text, 26 - key);
}

const cipher = caesarEncrypt("Hello World", 3);
console.log("Ciphertext:", cipher);
console.log("Decrypted :", caesarDecrypt(cipher, 3));`
    },

    mono: {
      cpp: `// Monoalphabetic Cipher — C++17
#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

string buildCipherAlpha(string keyword) {
    string alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", cipher = "";
    transform(keyword.begin(), keyword.end(), keyword.begin(), ::toupper);
    for (char c : keyword)
        if (isalpha(c) && cipher.find(c) == string::npos) cipher += c;
    for (char c : alpha)
        if (cipher.find(c) == string::npos) cipher += c;
    return cipher;
}

string monoTransform(const string& text, const string& from, const string& to) {
    string out = text;
    for (char& ch : out) {
        if (isalpha(ch)) {
            char mapped = to[from.find(toupper(ch))];
            ch = isupper(ch) ? mapped : tolower(mapped);
        }
    }
    return out;
}

int main() {
    string plainA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    string cipherA = buildCipherAlpha("CRYPTO");
    string enc = monoTransform("Hello World", plainA, cipherA);
    cout << "Cipher Alpha: " << cipherA << endl;
    cout << "Encrypted   : " << enc << endl;
    cout << "Decrypted   : " << monoTransform(enc, cipherA, plainA) << endl;
}`,
      java: `// Monoalphabetic Cipher — Java
public class MonoCipher {
    static final String PLAIN = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    static String buildCipherAlpha(String keyword) {
        keyword = keyword.toUpperCase().replaceAll("[^A-Z]", "");
        StringBuilder sb = new StringBuilder();
        for (char c : keyword.toCharArray())
            if (sb.indexOf(String.valueOf(c)) < 0) sb.append(c);
        for (char c = 'A'; c <= 'Z'; c++)
            if (sb.indexOf(String.valueOf(c)) < 0) sb.append(c);
        return sb.toString();
    }

    static String transform(String text, String from, String to) {
        StringBuilder out = new StringBuilder();
        for (char ch : text.toCharArray()) {
            int idx = from.indexOf(Character.toUpperCase(ch));
            if (idx >= 0) {
                char m = to.charAt(idx);
                out.append(Character.isUpperCase(ch) ? m : Character.toLowerCase(m));
            } else out.append(ch);
        }
        return out.toString();
    }

    public static void main(String[] args) {
        String cAlpha = buildCipherAlpha("CRYPTO");
        String enc = transform("Hello World", PLAIN, cAlpha);
        System.out.println("Encrypted: " + enc);
        System.out.println("Decrypted: " + transform(enc, cAlpha, PLAIN));
    }
}`,
      python: `# Monoalphabetic Cipher — Python 3
PLAIN = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"

def build_cipher_alpha(keyword: str) -> str:
    seen, out = set(), []
    for c in keyword.upper() + PLAIN:
        if c.isalpha() and c not in seen:
            seen.add(c)
            out.append(c)
    return "".join(out)

def mono_encrypt(text: str, c_alpha: str) -> str:
    table = str.maketrans(PLAIN + PLAIN.lower(), c_alpha + c_alpha.lower())
    return text.translate(table)

def mono_decrypt(text: str, c_alpha: str) -> str:
    table = str.maketrans(c_alpha + c_alpha.lower(), PLAIN + PLAIN.lower())
    return text.translate(table)

if __name__ == "__main__":
    ca = build_cipher_alpha("CRYPTO")
    enc = mono_encrypt("Hello World", ca)
    print("Encrypted:", enc)
    print("Decrypted:", mono_decrypt(enc, ca))`,
      js: `// Monoalphabetic Cipher — JavaScript (ES6+)
const PLAIN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function buildCipherAlpha(keyword) {
    const seen = new Set();
    const out = [];
    for (const c of (keyword.toUpperCase().replace(/[^A-Z]/g, '') + PLAIN)) {
        if (!seen.has(c)) { seen.add(c); out.push(c); }
    }
    return out.join('');
}

function monoTransform(text, from, to) {
    return text.split('').map(ch => {
        const idx = from.indexOf(ch.toUpperCase());
        if (idx < 0) return ch;
        const m = to[idx];
        return ch === ch.toUpperCase() ? m : m.toLowerCase();
    }).join('');
}

const cAlpha = buildCipherAlpha('CRYPTO');
const enc = monoTransform('Hello World', PLAIN, cAlpha);
console.log('Encrypted:', enc);
console.log('Decrypted:', monoTransform(enc, cAlpha, PLAIN));`
    },

    affine: {
      cpp: `// Affine Cipher — C++17
#include <iostream>
#include <string>
using namespace std;

int modInverse(int a, int m) {
    a = ((a % m) + m) % m;
    for (int x = 1; x < m; x++)
        if ((a * x) % m == 1) return x;
    return -1;
}

string affineEncrypt(const string& text, int a, int b) {
    string out = text;
    for (char& ch : out) {
        if (isalpha(ch)) {
            int base = isupper(ch) ? 'A' : 'a';
            int x = ch - base;
            ch = char(((a * x + b) % 26 + 26) % 26 + base);
        }
    }
    return out;
}

string affineDecrypt(const string& text, int a, int b) {
    int aInv = modInverse(a, 26);
    string out = text;
    for (char& ch : out) {
        if (isalpha(ch)) {
            int base = isupper(ch) ? 'A' : 'a';
            int y = ch - base;
            ch = char((((aInv * (y - b)) % 26) + 26) % 26 + base);
        }
    }
    return out;
}

int main() {
    string enc = affineEncrypt("HELLO WORLD", 5, 8);
    cout << "Encrypted: " << enc << endl;
    cout << "Decrypted: " << affineDecrypt(enc, 5, 8) << endl;
}`,
      java: `// Affine Cipher — Java
public class AffineCipher {
    static int modInverse(int a, int m) {
        a = ((a % m) + m) % m;
        for (int x = 1; x < m; x++)
            if ((a * x) % m == 1) return x;
        return -1;
    }

    static String encrypt(String text, int a, int b) {
        StringBuilder sb = new StringBuilder();
        for (char ch : text.toCharArray()) {
            if (Character.isLetter(ch)) {
                int base = Character.isUpperCase(ch) ? 'A' : 'a';
                int x = ch - base;
                sb.append((char) ((((a * x + b) % 26) + 26) % 26 + base));
            } else sb.append(ch);
        }
        return sb.toString();
    }

    static String decrypt(String text, int a, int b) {
        int aInv = modInverse(a, 26);
        StringBuilder sb = new StringBuilder();
        for (char ch : text.toCharArray()) {
            if (Character.isLetter(ch)) {
                int base = Character.isUpperCase(ch) ? 'A' : 'a';
                int y = ch - base;
                sb.append((char) ((((aInv * (y - b)) % 26) + 26) % 26 + base));
            } else sb.append(ch);
        }
        return sb.toString();
    }

    public static void main(String[] args) {
        String enc = encrypt("HELLO WORLD", 5, 8);
        System.out.println("Encrypted: " + enc);
        System.out.println("Decrypted: " + decrypt(enc, 5, 8));
    }
}`,
      python: `# Affine Cipher — Python 3

def mod_inverse(a: int, m: int = 26) -> int:
    return pow(a, -1, m)  # Python 3.8+ modular inverse

def affine_encrypt(text: str, a: int, b: int) -> str:
    out = []
    for ch in text:
        if ch.isalpha():
            base = ord('A') if ch.isupper() else ord('a')
            out.append(chr((a * (ord(ch) - base) + b) % 26 + base))
        else:
            out.append(ch)
    return ''.join(out)

def affine_decrypt(text: str, a: int, b: int) -> str:
    a_inv = mod_inverse(a, 26)
    out = []
    for ch in text:
        if ch.isalpha():
            base = ord('A') if ch.isupper() else ord('a')
            out.append(chr((a_inv * (ord(ch) - base - b)) % 26 + base))
        else:
            out.append(ch)
    return ''.join(out)

if __name__ == "__main__":
    enc = affine_encrypt("HELLO WORLD", 5, 8)
    print("Encrypted:", enc)
    print("Decrypted:", affine_decrypt(enc, 5, 8))`,
      js: `// Affine Cipher — JavaScript (ES6+)
const mod = (n, m) => ((n % m) + m) % m;

function modInverse(a, m = 26) {
    for (let x = 1; x < m; x++)
        if (mod(a * x, m) === 1) return x;
    return null;
}

function affineProcess(text, a, b, decrypt = false) {
    const aInv = modInverse(a, 26);
    return text.split('').map(ch => {
        if (!/[A-Za-z]/.test(ch)) return ch;
        const base = ch >= 'a' ? 97 : 65;
        const x = ch.charCodeAt(0) - base;
        const y = decrypt ? mod(aInv * (x - b), 26) : mod(a * x + b, 26);
        return String.fromCharCode(y + base);
    }).join('');
}

const enc = affineProcess("HELLO WORLD", 5, 8, false);
console.log("Encrypted:", enc);
console.log("Decrypted:", affineProcess(enc, 5, 8, true));`
    },

    playfair: {
      cpp: `// Playfair Cipher — C++17
#include <iostream>
#include <string>
#include <vector>
using namespace std;

vector<string> buildGrid(string key) {
    string used = "", alpha = "ABCDEFGHIKLMNOPQRSTUVWXYZ";
    for (char c : key) {
        c = toupper(c) == 'J' ? 'I' : toupper(c);
        if (isalpha(c) && used.find(c) == string::npos) used += c;
    }
    for (char c : alpha)
        if (used.find(c) == string::npos) used += c;
    vector<string> grid(5);
    for (int r = 0; r < 5; r++) grid[r] = used.substr(r * 5, 5);
    return grid;
}

pair<int,int> findPos(const vector<string>& g, char ch) {
    for (int r = 0; r < 5; r++)
        for (int c = 0; c < 5; c++)
            if (g[r][c] == ch) return {r, c};
    return {-1, -1};
}

string playfair(string text, string key, bool decrypt = false) {
    auto g = buildGrid(key);
    string clean = "";
    for (char c : text) if (isalpha(c)) clean += (toupper(c) == 'J' ? 'I' : toupper(c));
    string prep = "";
    if (!decrypt) {
        for (size_t i = 0; i < clean.size(); ) {
            prep += clean[i];
            if (i + 1 < clean.size() && clean[i] == clean[i + 1]) { prep += 'X'; i++; }
            else if (i + 1 < clean.size()) { prep += clean[i + 1]; i += 2; }
            else { prep += 'X'; i++; }
        }
    } else prep = clean;

    int d = decrypt ? 4 : 1;
    string out = "";
    for (size_t i = 0; i + 1 < prep.size(); i += 2) {
        auto [r1, c1] = findPos(g, prep[i]);
        auto [r2, c2] = findPos(g, prep[i + 1]);
        if (r1 == r2)      { out += g[r1][(c1 + d) % 5]; out += g[r2][(c2 + d) % 5]; }
        else if (c1 == c2) { out += g[(r1 + d) % 5][c1]; out += g[(r2 + d) % 5][c2]; }
        else               { out += g[r1][c2];           out += g[r2][c1]; }
    }
    return out;
}

int main() {
    string enc = playfair("HELLO WORLD", "MONARCHY", false);
    cout << "Encrypted: " << enc << endl;
    cout << "Decrypted: " << playfair(enc, "MONARCHY", true) << endl;
}`,
      java: `// Playfair Cipher — Java
public class PlayfairCipher {
    static char[][] buildGrid(String key) {
        String alpha = "ABCDEFGHIKLMNOPQRSTUVWXYZ";
        StringBuilder used = new StringBuilder();
        for (char c : (key.toUpperCase().replace('J', 'I') + alpha).toCharArray())
            if (c >= 'A' && c <= 'Z' && used.indexOf(String.valueOf(c)) < 0)
                used.append(c);
        char[][] grid = new char[5][5];
        for (int i = 0; i < 25; i++) grid[i / 5][i % 5] = used.charAt(i);
        return grid;
    }

    static int[] findPos(char[][] grid, char ch) {
        for (int r = 0; r < 5; r++)
            for (int c = 0; c < 5; c++)
                if (grid[r][c] == ch) return new int[]{r, c};
        return new int[]{-1, -1};
    }

    static String process(String text, String key, boolean decrypt) {
        char[][] g = buildGrid(key);
        String clean = text.toUpperCase().replace('J', 'I').replaceAll("[^A-Z]", "");
        StringBuilder prep = new StringBuilder();
        if (!decrypt) {
            for (int i = 0; i < clean.length(); ) {
                prep.append(clean.charAt(i));
                if (i + 1 < clean.length() && clean.charAt(i) == clean.charAt(i + 1)) {
                    prep.append('X'); i++;
                } else if (i + 1 < clean.length()) {
                    prep.append(clean.charAt(i + 1)); i += 2;
                } else { prep.append('X'); i++; }
            }
        } else prep.append(clean);

        int d = decrypt ? 4 : 1;
        StringBuilder out = new StringBuilder();
        for (int i = 0; i + 1 < prep.length(); i += 2) {
            int[] p1 = findPos(g, prep.charAt(i));
            int[] p2 = findPos(g, prep.charAt(i + 1));
            if (p1[0] == p2[0]) {
                out.append(g[p1[0]][(p1[1] + d) % 5]).append(g[p2[0]][(p2[1] + d) % 5]);
            } else if (p1[1] == p2[1]) {
                out.append(g[(p1[0] + d) % 5][p1[1]]).append(g[(p2[0] + d) % 5][p2[1]]);
            } else {
                out.append(g[p1[0]][p2[1]]).append(g[p2[0]][p1[1]]);
            }
        }
        return out.toString();
    }

    public static void main(String[] args) {
        String enc = process("HELLO WORLD", "MONARCHY", false);
        System.out.println("Encrypted: " + enc);
        System.out.println("Decrypted: " + process(enc, "MONARCHY", true));
    }
}`,
      python: `# Playfair Cipher — Python 3

def build_grid(keyword: str):
    alpha = "ABCDEFGHIKLMNOPQRSTUVWXYZ"
    seen, chars = set(), []
    for c in keyword.upper().replace("J", "I") + alpha:
        if c.isalpha() and c not in seen:
            seen.add(c)
            chars.append(c)
    return [chars[i:i + 5] for i in range(0, 25, 5)]

def find_pos(grid, ch):
    for r in range(5):
        for c in range(5):
            if grid[r][c] == ch:
                return r, c

def prepare(text: str) -> str:
    clean = [c for c in text.upper().replace("J", "I") if c.isalpha()]
    out, i = [], 0
    while i < len(clean):
        out.append(clean[i])
        if i + 1 < len(clean) and clean[i] == clean[i + 1]:
            out.append("X")
            i += 1
        elif i + 1 < len(clean):
            out.append(clean[i + 1])
            i += 2
        else:
            out.append("X")
            i += 1
    return "".join(out)

def playfair(text: str, keyword: str, decrypt: bool = False) -> str:
    grid = build_grid(keyword)
    data = "".join(c for c in text.upper().replace("J", "I") if c.isalpha()) if decrypt else prepare(text)
    d = 4 if decrypt else 1
    out = []
    for i in range(0, len(data), 2):
        r1, c1 = find_pos(grid, data[i])
        r2, c2 = find_pos(grid, data[i + 1])
        if r1 == r2:
            out.extend([grid[r1][(c1 + d) % 5], grid[r2][(c2 + d) % 5]])
        elif c1 == c2:
            out.extend([grid[(r1 + d) % 5][c1], grid[(r2 + d) % 5][c2]])
        else:
            out.extend([grid[r1][c2], grid[r2][c1]])
    return "".join(out)

if __name__ == "__main__":
    enc = playfair("HELLO WORLD", "MONARCHY")
    print("Encrypted:", enc)
    print("Decrypted:", playfair(enc, "MONARCHY", decrypt=True))`,
      js: `// Playfair Cipher — JavaScript (ES6+)
function buildPlayfairGrid(keyword) {
    const clean = (keyword.toUpperCase().replace(/J/g, 'I') + 'ABCDEFGHIKLMNOPQRSTUVWXYZ')
        .replace(/[^A-Z]/g, '');
    const unique = [...new Set(clean)];
    return Array.from({ length: 5 }, (_, r) => unique.slice(r * 5, r * 5 + 5));
}

function playfairProcess(text, keyword, decrypt = false) {
    const grid = buildPlayfairGrid(keyword);
    const pos = ch => {
        for (let r = 0; r < 5; r++)
            for (let c = 0; c < 5; c++)
                if (grid[r][c] === ch) return [r, c];
    };
    const clean = text.toUpperCase().replace(/J/g, 'I').replace(/[^A-Z]/g, '');
    let data = clean;
    if (!decrypt) {
        data = '';
        for (let i = 0; i < clean.length; ) {
            data += clean[i];
            if (clean[i] === clean[i + 1]) { data += 'X'; i++; }
            else if (i + 1 < clean.length) { data += clean[i + 1]; i += 2; }
            else { data += 'X'; i++; }
        }
    }
    const d = decrypt ? 4 : 1;
    let out = '';
    for (let i = 0; i + 1 < data.length; i += 2) {
        const [r1, c1] = pos(data[i]);
        const [r2, c2] = pos(data[i + 1]);
        if (r1 === r2)      out += grid[r1][(c1 + d) % 5] + grid[r2][(c2 + d) % 5];
        else if (c1 === c2) out += grid[(r1 + d) % 5][c1] + grid[(r2 + d) % 5][c2];
        else                out += grid[r1][c2] + grid[r2][c1];
    }
    return out;
}

const enc = playfairProcess('HELLO WORLD', 'MONARCHY', false);
console.log('Encrypted:', enc);
console.log('Decrypted:', playfairProcess(enc, 'MONARCHY', true));`
    },

    hill: {
      cpp: `// Hill Cipher (2x2) — C++17
#include <iostream>
#include <string>
using namespace std;

int mod(int n, int m) { return ((n % m) + m) % m; }

int modInverse(int a, int m) {
    a = mod(a, m);
    for (int x = 1; x < m; x++) if (mod(a * x, m) == 1) return x;
    return -1;
}

string hill2x2(string text, int K[2][2], bool decrypt = false) {
    int M[2][2] = {{K[0][0], K[0][1]}, {K[1][0], K[1][1]}};
    if (decrypt) {
        int det = mod(K[0][0]*K[1][1] - K[0][1]*K[1][0], 26);
        int di = modInverse(det, 26);
        M[0][0] = mod(di * K[1][1], 26);  M[0][1] = mod(-di * K[0][1], 26);
        M[1][0] = mod(-di * K[1][0], 26); M[1][1] = mod(di * K[0][0], 26);
    }
    string clean = "";
    for (char c : text) if (isalpha(c)) clean += toupper(c);
    if (!decrypt && clean.size() % 2 != 0) clean += 'X';

    string out = "";
    for (size_t i = 0; i + 1 < clean.size(); i += 2) {
        int p0 = clean[i] - 'A', p1 = clean[i + 1] - 'A';
        out += char(mod(M[0][0]*p0 + M[0][1]*p1, 26) + 'A');
        out += char(mod(M[1][0]*p0 + M[1][1]*p1, 26) + 'A');
    }
    return out;
}

int main() {
    int K[2][2] = {{3, 3}, {2, 5}};
    string enc = hill2x2("HELP", K, false);
    cout << "Encrypted: " << enc << endl;
    cout << "Decrypted: " << hill2x2(enc, K, true) << endl;
}`,
      java: `// Hill Cipher (2x2) — Java
public class HillCipher {
    static int mod(int n, int m) { return ((n % m) + m) % m; }

    static int modInverse(int a, int m) {
        a = mod(a, m);
        for (int x = 1; x < m; x++) if (mod(a * x, m) == 1) return x;
        return -1;
    }

    static String process(String text, int[][] K, boolean decrypt) {
        int[][] M = K;
        if (decrypt) {
            int det = mod(K[0][0] * K[1][1] - K[0][1] * K[1][0], 26);
            int di = modInverse(det, 26);
            M = new int[][]{
                { mod(di * K[1][1], 26), mod(-di * K[0][1], 26) },
                { mod(-di * K[1][0], 26), mod(di * K[0][0], 26) }
            };
        }
        String clean = text.toUpperCase().replaceAll("[^A-Z]", "");
        if (!decrypt && clean.length() % 2 != 0) clean += "X";

        StringBuilder out = new StringBuilder();
        for (int i = 0; i + 1 < clean.length(); i += 2) {
            int p0 = clean.charAt(i) - 'A', p1 = clean.charAt(i + 1) - 'A';
            out.append((char) (mod(M[0][0] * p0 + M[0][1] * p1, 26) + 'A'));
            out.append((char) (mod(M[1][0] * p0 + M[1][1] * p1, 26) + 'A'));
        }
        return out.toString();
    }

    public static void main(String[] args) {
        int[][] K = {{3, 3}, {2, 5}};
        String enc = process("HELP", K, false);
        System.out.println("Encrypted: " + enc);
        System.out.println("Decrypted: " + process(enc, K, true));
    }
}`,
      python: `# Hill Cipher (2x2) — Python 3

def hill_inverse(K):
    det = (K[0][0] * K[1][1] - K[0][1] * K[1][0]) % 26
    di = pow(det, -1, 26)
    return [
        [(di * K[1][1]) % 26, (-di * K[0][1]) % 26],
        [(-di * K[1][0]) % 26, (di * K[0][0]) % 26],
    ]

def hill_2x2(text: str, K, decrypt: bool = False) -> str:
    M = hill_inverse(K) if decrypt else K
    clean = [c for c in text.upper() if c.isalpha()]
    if not decrypt and len(clean) % 2 != 0:
        clean.append("X")
    out = []
    for i in range(0, len(clean), 2):
        p0, p1 = ord(clean[i]) - 65, ord(clean[i + 1]) - 65
        c0 = (M[0][0] * p0 + M[0][1] * p1) % 26
        c1 = (M[1][0] * p0 + M[1][1] * p1) % 26
        out.extend([chr(c0 + 65), chr(c1 + 65)])
    return "".join(out)

if __name__ == "__main__":
    K = [[3, 3], [2, 5]]
    enc = hill_2x2("HELP", K)
    print("Encrypted:", enc)
    print("Decrypted:", hill_2x2(enc, K, decrypt=True))`,
      js: `// Hill Cipher (2x2) — JavaScript (ES6+)
const mod = (n, m) => ((n % m) + m) % m;

function modInverse(a, m = 26) {
    a = mod(a, m);
    for (let x = 1; x < m; x++) if (mod(a * x, m) === 1) return x;
    return null;
}

function hill2x2(text, K, decrypt = false) {
    let M = K;
    if (decrypt) {
        const det = mod(K[0][0] * K[1][1] - K[0][1] * K[1][0], 26);
        const di = modInverse(det, 26);
        M = [
            [mod(di * K[1][1], 26), mod(-di * K[0][1], 26)],
            [mod(-di * K[1][0], 26), mod(di * K[0][0], 26)]
        ];
    }
    let clean = text.toUpperCase().replace(/[^A-Z]/g, '');
    if (!decrypt && clean.length % 2 !== 0) clean += 'X';
    let out = '';
    for (let i = 0; i + 1 < clean.length; i += 2) {
        const p0 = clean.charCodeAt(i) - 65, p1 = clean.charCodeAt(i + 1) - 65;
        out += String.fromCharCode(mod(M[0][0] * p0 + M[0][1] * p1, 26) + 65);
        out += String.fromCharCode(mod(M[1][0] * p0 + M[1][1] * p1, 26) + 65);
    }
    return out;
}

const K = [[3, 3], [2, 5]];
const enc = hill2x2('HELP', K, false);
console.log('Encrypted:', enc);
console.log('Decrypted:', hill2x2(enc, K, true));`
    }
  };

  function getHighlighted(cipherId, lang) {
    const raw = samples[cipherId]?.[lang] || '';
    return { raw, html: highlight(raw, lang) };
  }

  return { samples, highlight, getHighlighted };
})();
