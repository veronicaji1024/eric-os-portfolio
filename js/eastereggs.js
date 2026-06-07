/**
 * Easter Eggs — ERIC_OS v1.0
 * - Konami Code → Matrix rain
 * - Terminal commands: hack, music, theme
 */

const EasterEggs = (() => {
  function init() {
    setupKonamiCode();
    extendTerminal();
  }

  // ========== KONAMI CODE ==========
  const KONAMI = [
    'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
    'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
    'b', 'a',
  ];
  let konamiIndex = 0;

  function setupKonamiCode() {
    document.addEventListener('keydown', (e) => {
      const expected = KONAMI[konamiIndex];
      if (e.key === expected || e.key.toLowerCase() === expected) {
        konamiIndex++;
        if (konamiIndex === KONAMI.length) {
          konamiIndex = 0;
          triggerMatrixRain();
        }
      } else {
        konamiIndex = 0;
      }
    });
  }

  // ========== MATRIX RAIN ==========
  function triggerMatrixRain() {
    const canvas = document.createElement('canvas');
    canvas.id = 'matrix-rain';
    canvas.style.cssText = `
      position: fixed; inset: 0; z-index: 99999;
      background: rgba(0, 0, 0, 0.92);
      cursor: pointer;
    `;
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const fontSize = 14;
    const cols = Math.floor(canvas.width / fontSize);
    const drops = new Array(cols).fill(1);
    const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEF';

    let frames = 0;
    let messageShown = false;

    function draw() {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#39ff14';
      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const char = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillStyle = Math.random() > 0.98 ? '#ffffff' : '#39ff14';
        ctx.fillText(char, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }

      frames++;

      // Show hidden message after 60 frames
      if (frames > 60 && !messageShown) {
        messageShown = true;
        showMatrixMessage(ctx, canvas);
      }

      if (frames < 600) {
        requestAnimationFrame(draw);
      } else {
        canvas.remove();
      }
    }

    draw();

    // Click to dismiss
    canvas.addEventListener('click', () => {
      canvas.remove();
    });
  }

  function showMatrixMessage(ctx, canvas) {
    const lines = [
      'SYSTEM BREACH DETECTED',
      '',
      '> You found a secret.',
      '> Eric_OS is watching.',
      '> There is no spoon.',
      '',
      '[ Click anywhere to exit ]',
    ];

    const x = canvas.width / 2;
    let y = canvas.height / 2 - lines.length * 12;

    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(x - 200, y - 30, 400, lines.length * 24 + 40);
    ctx.strokeStyle = '#39ff14';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 200, y - 30, 400, lines.length * 24 + 40);

    ctx.textAlign = 'center';
    ctx.font = '14px monospace';

    lines.forEach((line, i) => {
      if (i === 0) {
        ctx.fillStyle = '#ff4444';
        ctx.font = 'bold 16px monospace';
      } else {
        ctx.fillStyle = '#39ff14';
        ctx.font = '14px monospace';
      }
      ctx.fillText(line, x, y + i * 24);
    });
    ctx.restore();
  }

  // ========== TERMINAL EASTER EGG COMMANDS ==========
  function extendTerminal() {
    const input = document.getElementById('terminal-input');
    const output = document.getElementById('terminal-output');
    if (!input || !output) return;

    // Intercept Enter key before main terminal handler
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      const raw = input.value.trim().toLowerCase();

      if (raw === 'hack') {
        e.stopImmediatePropagation();
        input.value = '';
        addLine('eric@portfolio:~$ hack', '');
        runHackAnimation();
      } else if (raw === 'theme') {
        e.stopImmediatePropagation();
        input.value = '';
        addLine('eric@portfolio:~$ theme', '');
        toggleTheme();
      } else if (raw === 'matrix') {
        e.stopImmediatePropagation();
        input.value = '';
        addLine('eric@portfolio:~$ matrix', '');
        addLine('Entering the Matrix...', 'success');
        addLine('', '');
        setTimeout(triggerMatrixRain, 500);
      }
    }, true); // capture phase to run before main handler
  }

  function addLine(text, className) {
    const output = document.getElementById('terminal-output');
    const line = document.createElement('div');
    line.className = 'terminal-line' + (className ? ` ${className}` : '');
    line.textContent = text;
    output.appendChild(line);
    output.scrollTop = output.scrollHeight;
  }

  // ========== HACK ANIMATION ==========
  function runHackAnimation() {
    const hackLines = [
      { text: '[*] Initializing exploit framework...', class: 'info', delay: 0 },
      { text: '[*] Scanning target: eric-os.local', class: 'info', delay: 400 },
      { text: '[+] Port 22 — SSH Open', class: 'success', delay: 800 },
      { text: '[+] Port 80 — HTTP Open', class: 'success', delay: 1000 },
      { text: '[+] Port 443 — HTTPS Open', class: 'success', delay: 1200 },
      { text: '[*] Attempting brute force...', class: 'info', delay: 1600 },
      { text: '[*] Trying admin:admin...', class: '', delay: 2000 },
      { text: '[*] Trying root:password123...', class: '', delay: 2300 },
      { text: '[*] Trying eric:ilovepixels...', class: '', delay: 2600 },
      { text: '[!] ACCESS DENIED', class: 'error', delay: 3000 },
      { text: '[!] COUNTER-HACK DETECTED', class: 'error', delay: 3400 },
      { text: '[!] Your IP has been logged: 127.0.0.1', class: 'error', delay: 3800 },
      { text: '', class: '', delay: 4200 },
      { text: 'Just kidding :) Nice try though!', class: 'success', delay: 4600 },
      { text: '', class: '', delay: 5000 },
    ];

    hackLines.forEach(({ text, class: cls, delay }) => {
      setTimeout(() => addLine(text, cls), delay);
    });
  }

  // ========== THEME TOGGLE ==========
  let altTheme = false;
  function toggleTheme() {
    altTheme = !altTheme;
    const root = document.documentElement;

    if (altTheme) {
      root.style.setProperty('--pixel-green', '#ff6ec7');
      root.style.setProperty('--pixel-blue', '#ffe74c');
      root.style.setProperty('--pixel-pink', '#39ff14');
      root.style.setProperty('--pixel-yellow', '#00d4ff');
      root.style.setProperty('--bg-desktop', '#1a0a2e');
      addLine('Theme switched: CYBERPUNK mode', 'success');
    } else {
      root.style.removeProperty('--pixel-green');
      root.style.removeProperty('--pixel-blue');
      root.style.removeProperty('--pixel-pink');
      root.style.removeProperty('--pixel-yellow');
      root.style.removeProperty('--bg-desktop');
      addLine('Theme switched: DEFAULT mode', 'success');
    }
    addLine('', '');
  }

  return { init };
})();

// Init after DOM ready
document.addEventListener('DOMContentLoaded', () => {
  EasterEggs.init();
});
