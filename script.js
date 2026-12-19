const root = document.documentElement;
const themeButton = document.querySelector(".theme-toggle");
const themeIcon = document.querySelector(".theme-icon");
const themeLabel = document.querySelector(".theme-label");
const savedTheme = localStorage.getItem("playfair-theme");
if (savedTheme) root.dataset.theme = savedTheme;
function updateThemeLabel() {
  const dark = root.dataset.theme === "dark";
  themeIcon.textContent = dark ? "☾" : "☼";
  themeLabel.textContent = dark ? "Dark mode" : "Light mode";
}
updateThemeLabel();
themeButton.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("playfair-theme", root.dataset.theme);
  updateThemeLabel();
});

const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
menuButton.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.textContent = open ? "×" : "☰";
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.textContent = "☰";
}));

const toast = document.querySelector(".toast");
let toastTimer;
document.querySelectorAll("[data-copy]").forEach(button => {
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      toast.textContent = "Ciphertext copied to clipboard";
    } catch {
      toast.textContent = "Copy is unavailable in this browser context";
    }
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  });
});

// Highlight the current section in the navigation for easier orientation.
const sections = [...document.querySelectorAll("main section[id]")];
const navLinks = [...document.querySelectorAll(".nav a")];
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          const active = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("active", active);
        });
      }
    });
  }, { rootMargin: "-25% 0px -65% 0px" });
  sections.forEach(section => observer.observe(section));
}


// Interactive Playfair Cipher lab: encryption, decryption and a transparent pair-by-pair trace.
(() => {
  const keyField = document.getElementById('lab-key');
  const inputField = document.getElementById('lab-input');
  const outputField = document.getElementById('lab-output');
  const stepsField = document.getElementById('lab-steps');
  const matrixField = document.getElementById('lab-matrix');
  const statusField = document.getElementById('lab-status');
  const resultLabel = document.getElementById('lab-result-label');
  if (!keyField || !inputField || !outputField || !stepsField || !matrixField) return;

  const alphabet = 'ABCDEFGHIKLMNOPQRSTUVWXYZ';
  let currentOutput = 'GATLMZCLRQXA';
  const clean = value => value.toUpperCase().replace(/J/g, 'I').replace(/[^A-Z]/g, '');

  function buildSquare(keyword) {
    const key = clean(keyword);
    if (!key) throw new Error('Enter a keyword containing at least one letter.');
    const letters = [...new Set(key + alphabet)];
    const square = letters.slice(0, 25);
    const positions = {};
    square.forEach((letter, index) => positions[letter] = { row: Math.floor(index / 5), col: index % 5 });
    return { square, positions };
  }

  function prepare(text) {
    const source = clean(text);
    if (!source) throw new Error('Enter a message containing at least one letter.');
    const pairs = [];
    let i = 0;
    while (i < source.length) {
      const first = source[i];
      if (i + 1 >= source.length) {
        pairs.push({ pair: first + (first === 'X' ? 'Q' : 'X'), note: 'A filler completes the final single letter.' });
        i++;
      } else if (first === source[i + 1]) {
        pairs.push({ pair: first + (first === 'X' ? 'Q' : 'X'), note: 'A filler separates the repeated letters.' });
        i++;
      } else {
        pairs.push({ pair: first + source[i + 1], note: '' });
        i += 2;
      }
    }
    return pairs;
  }

  function transform(pair, positions, direction) {
    const [a, b] = pair;
    const p = positions[a], q = positions[b];
    let result, rule, detail;
    if (p.row === q.row) {
      const shift = direction === 'encrypt' ? 1 : 4;
      result = alphabetLetter(p.row, (p.col + shift) % 5) + alphabetLetter(q.row, (q.col + shift) % 5);
      rule = 'Same row';
      detail = direction === 'encrypt' ? 'Move each letter one cell to the right (wrap around at the edge).' : 'Move each letter one cell to the left (wrap around at the edge).';
    } else if (p.col === q.col) {
      const shift = direction === 'encrypt' ? 1 : 4;
      result = alphabetLetter((p.row + shift) % 5, p.col) + alphabetLetter((q.row + shift) % 5, q.col);
      rule = 'Same column';
      detail = direction === 'encrypt' ? 'Move each letter one cell down (wrap to the top if needed).' : 'Move each letter one cell up (wrap to the bottom if needed).';
    } else {
      result = alphabetLetter(p.row, q.col) + alphabetLetter(q.row, p.col);
      rule = 'Rectangle';
      detail = 'Keep each letter in its own row, but switch to the other letter’s column.';
    }
    return { result, rule, detail, p, q };
  }
  function alphabetLetter(row, col) { return squareNow[row * 5 + col]; }
  let squareNow = [];

  function showMatrix(square, positions) {
    matrixField.innerHTML = '';
    square.forEach((letter, i) => {
      const cell = document.createElement('span');
      cell.textContent = letter;
      cell.title = `${letter}: row ${Math.floor(i / 5) + 1}, column ${(i % 5) + 1}`;
      matrixField.appendChild(cell);
    });
  }

  function run(direction) {
    try {
      const { square, positions } = buildSquare(keyField.value);
      squareNow = square;
      showMatrix(square, positions);
      const raw = clean(inputField.value);
      if (!raw) throw new Error('Enter a message containing at least one letter.');
      const pairs = direction === 'encrypt'
        ? prepare(raw)
        : (raw.length % 2 ? (() => { throw new Error('Ciphertext must contain an even number of letters.'); })() : raw.match(/.{2}/g).map(pair => ({ pair, note: '' })));
      const rows = [];
      let result = '';
      pairs.forEach((item, index) => {
        const { pair, note } = item;
        const step = transform(pair, positions, direction);
        result += step.result;
        const p = step.p, q = step.q;
        const filler = note ? `<div class="lab-filler-note">Preparation: ${note}</div>` : '';
        rows.push(`<article class="lab-step"><div class="lab-step-top"><span>PAIR ${String(index + 1).padStart(2, '0')}</span><strong>${pair} <b>→</b> ${step.result}</strong></div><div class="lab-step-meta"><span>${step.rule}</span><span>${pair[0]} = row ${p.row + 1}, column ${p.col + 1}</span><span>${pair[1]} = row ${q.row + 1}, column ${q.col + 1}</span></div><p>${step.detail}</p>${filler}</article>`);
      });
      currentOutput = result;
      outputField.textContent = result.match(/.{1,2}/g).join(' ');
      resultLabel.textContent = direction === 'encrypt' ? 'CIPHERTEXT / ENCRYPTED OUTPUT' : 'PLAINTEXT / DECRYPTED OUTPUT';
      statusField.textContent = `${pairs.length} letter pairs processed`;
      stepsField.innerHTML = rows.join('');
    } catch (error) {
      outputField.textContent = '—';
      resultLabel.textContent = 'CHECK YOUR INPUT';
      statusField.textContent = 'Could not process message';
      stepsField.innerHTML = `<p class="lab-error">${error.message}</p>`;
    }
  }

  document.getElementById('lab-encrypt').addEventListener('click', () => run('encrypt'));
  document.getElementById('lab-decrypt').addEventListener('click', () => run('decrypt'));
  document.getElementById('lab-clear').addEventListener('click', () => {
    inputField.value = ''; outputField.textContent = '—'; currentOutput = '';
    resultLabel.textContent = 'CIPHERTEXT / OUTPUT'; statusField.textContent = 'Ready for a new message';
    stepsField.innerHTML = '<p>Enter a message, then choose Encrypt or Decrypt.</p>';
  });
  document.getElementById('lab-copy').addEventListener('click', async () => {
    if (!currentOutput) return;
    try { await navigator.clipboard.writeText(currentOutput); statusField.textContent = 'Output copied to clipboard'; }
    catch { statusField.textContent = 'Clipboard unavailable in this browser'; }
  });
  keyField.addEventListener('input', () => {
    try { const built = buildSquare(keyField.value); squareNow = built.square; showMatrix(built.square, built.positions); }
    catch { matrixField.innerHTML = ''; }
  });
  // Load a working example immediately so the feature is discoverable.
  const initial = buildSquare(keyField.value); squareNow = initial.square; showMatrix(initial.square, initial.positions);
  run('encrypt');
})();
