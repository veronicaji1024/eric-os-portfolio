/**
 * Boot Sequence — ERIC_OS v1.0
 * Simulates a retro BIOS boot animation before showing the desktop.
 */

const Boot = (() => {
  const bootLines = [
    'ERIC_OS BIOS v1.0',
    'Copyright (c) 2026 Eric Jiang. All rights reserved.',
    '',
    'Checking memory.......... 640K OK',
    'Detecting peripherals.... Keyboard OK | Mouse OK',
    'Loading pixel engine..... Done',
    'Mounting creativity...... Done',
    'Initializing fun mode.... [ACTIVATED]',
    '',
    'All systems ready. Welcome, visitor!',
  ];

  const CHAR_DELAY = 18;      // ms per character
  const LINE_DELAY = 200;     // ms between lines
  const BOOT_DURATION = 3500; // total boot time in ms

  let bootScreen = null;
  let bootText = null;
  let bootProgress = null;
  let desktop = null;
  let skipped = false;

  function init() {
    bootScreen = document.getElementById('boot-screen');
    bootText = document.getElementById('boot-text');
    bootProgress = document.getElementById('boot-progress');
    desktop = document.getElementById('desktop');

    // Skip on any key or click
    const skipHandler = () => {
      if (!skipped) {
        skipped = true;
        finishBoot();
      }
    };
    document.addEventListener('keydown', skipHandler, { once: true });
    bootScreen.addEventListener('click', skipHandler, { once: true });

    startBoot();
  }

  async function startBoot() {
    const startTime = Date.now();

    for (let i = 0; i < bootLines.length; i++) {
      if (skipped) return;

      const line = bootLines[i];
      const lineEl = document.createElement('div');
      lineEl.className = 'line';
      bootText.appendChild(lineEl);

      // Type out each character
      for (let j = 0; j < line.length; j++) {
        if (skipped) return;
        lineEl.textContent = line.substring(0, j + 1);
        await sleep(CHAR_DELAY);
      }

      // Update progress
      const progress = ((i + 1) / bootLines.length) * 100;
      bootProgress.style.width = progress + '%';

      // Scroll to bottom
      bootText.scrollTop = bootText.scrollHeight;

      await sleep(LINE_DELAY);
    }

    // Wait a bit after finishing text
    if (!skipped) {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, BOOT_DURATION - elapsed);
      await sleep(remaining);
      finishBoot();
    }
  }

  function finishBoot() {
    skipped = true;

    // Quick fade out boot screen
    bootScreen.style.transition = 'opacity 0.4s ease';
    bootScreen.style.opacity = '0';

    // CRT power-on white flash
    const flash = document.createElement('div');
    flash.style.cssText = 'position:fixed;inset:0;background:white;z-index:10001;pointer-events:none;';
    document.body.appendChild(flash);

    // Flash → fade to screen
    setTimeout(() => {
      flash.style.transition = 'opacity 0.3s ease';
      flash.style.opacity = '0';
    }, 50);

    setTimeout(() => {
      flash.remove();
      bootScreen.classList.add('hidden');
      desktop.classList.remove('hidden');
      desktop.style.animation = 'desktopFadeIn 0.5s ease';

      // Start starfield
      if (typeof Starfield !== 'undefined') {
        Starfield.init();
      }

      // Initialize main app after desktop is visible
      if (typeof Main !== 'undefined') {
        Main.init();
      }
    }, 350);
  }

  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Auto-start when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return { init };
})();
