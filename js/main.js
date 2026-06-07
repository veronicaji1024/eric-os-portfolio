/**
 * Main — Desktop & Window Manager for ERIC_OS v1.0
 */

const Main = (() => {
  let highestZ = 100;
  const openWindows = new Map(); // windowId -> { element, minimized }

  // About me bio text for typewriter
  const BIO_TEXT = "Hi! I'm Eric, a middle school student who loves building things with code, making pixel art, and exploring everything tech. Welcome to my little corner of the internet!";

  function init() {
    setupClock();
    setupDesktopIcons();
    setupIconDrag();
    setupWindowControls();
    setupTerminal();
    setupWeChat();
    setupDesktopPet();
    setupTaskbarDrag();
    triggerEntranceAnimations();
  }

  // ========== CLOCK ==========
  function setupClock() {
    const clockEl = document.getElementById('taskbar-clock');
    function updateClock() {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, '0');
      const m = String(now.getMinutes()).padStart(2, '0');
      clockEl.textContent = `${h}:${m}`;
    }
    updateClock();
    setInterval(updateClock, 10000);
  }

  // ========== DESKTOP ICONS ==========
  function setupDesktopIcons() {
    const icons = document.querySelectorAll('.desktop-icon');
    // Set initial positions in a column
    icons.forEach((icon, i) => {
      icon.style.left = '24px';
      icon.style.top = (24 + i * 100) + 'px';
      // Double-click only to open (with press feedback)
      icon.addEventListener('dblclick', () => {
        icon.classList.add('pressing');
        setTimeout(() => icon.classList.remove('pressing'), 250);
        openWindow(icon.dataset.window);
      });
    });
  }

  // ========== ICON DRAGGING ==========
  function setupIconDrag() {
    const icons = document.querySelectorAll('.desktop-icon');
    icons.forEach(icon => {
      let isDragging = false;
      let hasMoved = false;
      let offsetX = 0;
      let offsetY = 0;

      icon.addEventListener('mousedown', (e) => {
        isDragging = true;
        hasMoved = false;
        offsetX = e.clientX - icon.offsetLeft;
        offsetY = e.clientY - icon.offsetTop;
        icon.classList.add('dragging');
        e.preventDefault();
      });

      document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        hasMoved = true;
        const desktop = document.getElementById('desktop');
        const taskbarH = 48;
        const maxX = desktop.clientWidth - icon.offsetWidth;
        const maxY = desktop.clientHeight - taskbarH - icon.offsetHeight;

        const x = Math.max(0, Math.min(e.clientX - offsetX, maxX));
        const y = Math.max(0, Math.min(e.clientY - offsetY, maxY));

        icon.style.left = x + 'px';
        icon.style.top = y + 'px';
      });

      document.addEventListener('mouseup', () => {
        if (isDragging) {
          isDragging = false;
          icon.classList.remove('dragging');
        }
      });
    });
  }

  // ========== WINDOW MANAGEMENT ==========
  function openWindow(windowId) {
    const windowEl = document.getElementById(`window-${windowId}`);
    if (!windowEl) return;

    const state = openWindows.get(windowId);

    if (state) {
      // Already open
      if (state.minimized) {
        // Restore from minimize
        windowEl.classList.remove('minimized', 'hidden');
        state.minimized = false;
        updateTaskbarItem(windowId, false);
      }
      focusWindow(windowEl);
      return;
    }

    // Open new window
    windowEl.classList.remove('hidden');
    windowEl.classList.remove('closing');
    focusWindow(windowEl);

    openWindows.set(windowId, { element: windowEl, minimized: false });
    addTaskbarItem(windowId, windowEl);

    // Special: trigger typewriter for About bio
    if (windowId === 'about') {
      typewriterEffect('about-bio', BIO_TEXT);
    }

    // Special: animate skill blocks
    if (windowId === 'skills') {
      animateSkillBlocks(windowEl);
    }

    // Special: focus terminal input
    if (windowId === 'contact') {
      setTimeout(() => {
        document.getElementById('terminal-input')?.focus();
      }, 300);
    }
  }

  function closeWindow(windowId) {
    const windowEl = document.getElementById(`window-${windowId}`);
    if (!windowEl) return;

    windowEl.classList.add('closing');
    setTimeout(() => {
      windowEl.classList.add('hidden');
      windowEl.classList.remove('closing', 'focused');
      openWindows.delete(windowId);
      removeTaskbarItem(windowId);
    }, 200);
  }

  function toggleMaximize(windowId) {
    const windowEl = document.getElementById(`window-${windowId}`);
    if (!windowEl) return;

    const isMaximized = windowEl.classList.contains('maximized');
    const btn = windowEl.querySelector('.win-maximize');

    if (isMaximized) {
      // Restore: bring back saved position/size
      windowEl.classList.remove('maximized');
      const saved = windowEl._savedBounds;
      if (saved) {
        windowEl.style.top = saved.top;
        windowEl.style.left = saved.left;
        windowEl.style.width = saved.width;
        windowEl.style.height = saved.height;
      }
      if (btn) btn.textContent = '□';
    } else {
      // Save current bounds, then maximize
      windowEl._savedBounds = {
        top: windowEl.style.top || windowEl.offsetTop + 'px',
        left: windowEl.style.left || windowEl.offsetLeft + 'px',
        width: windowEl.style.width || windowEl.offsetWidth + 'px',
        height: windowEl.style.height || windowEl.offsetHeight + 'px',
      };
      windowEl.classList.add('maximized');
      if (btn) btn.textContent = '⧉';
    }

    focusWindow(windowEl);
  }

  function minimizeWindow(windowId) {
    const windowEl = document.getElementById(`window-${windowId}`);
    if (!windowEl) return;

    const state = openWindows.get(windowId);
    if (state) {
      windowEl.classList.add('minimized', 'hidden');
      windowEl.classList.remove('focused');
      state.minimized = true;
      updateTaskbarItem(windowId, true);
    }
  }

  function focusWindow(windowEl) {
    // Remove focus from all windows
    document.querySelectorAll('.window.focused').forEach(w => {
      w.classList.remove('focused');
    });
    // Focus this window
    windowEl.classList.add('focused');
    windowEl.style.zIndex = ++highestZ;

    // Update taskbar
    const windowId = windowEl.dataset.window;
    document.querySelectorAll('.taskbar-item').forEach(item => {
      item.classList.toggle('active', item.dataset.window === windowId);
    });
  }

  // ========== WINDOW CONTROLS ==========
  function setupWindowControls() {
    // Close & minimize buttons
    document.querySelectorAll('.window').forEach(windowEl => {
      const windowId = windowEl.dataset.window;

      windowEl.querySelector('.win-close')?.addEventListener('click', (e) => {
        e.stopPropagation();
        closeWindow(windowId);
      });

      windowEl.querySelector('.win-minimize')?.addEventListener('click', (e) => {
        e.stopPropagation();
        minimizeWindow(windowId);
      });

      windowEl.querySelector('.win-maximize')?.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMaximize(windowId);
      });

      // Focus on click
      windowEl.addEventListener('mousedown', () => {
        focusWindow(windowEl);
      });

      // Drag
      setupDrag(windowEl);
    });
  }

  // ========== WINDOW DRAGGING ==========
  function setupDrag(windowEl) {
    const titlebar = windowEl.querySelector('.window-titlebar');
    let isDragging = false;
    let offsetX = 0;
    let offsetY = 0;

    titlebar.addEventListener('mousedown', (e) => {
      // Don't drag if clicking buttons or maximized
      if (e.target.closest('.win-btn')) return;
      if (windowEl.classList.contains('maximized')) return;

      isDragging = true;
      offsetX = e.clientX - windowEl.offsetLeft;
      offsetY = e.clientY - windowEl.offsetTop;
      focusWindow(windowEl);

      e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;

      const x = e.clientX - offsetX;
      const y = e.clientY - offsetY;

      // Constrain to viewport
      const maxX = window.innerWidth - 60;
      const maxY = window.innerHeight - 80;

      windowEl.style.left = Math.max(0, Math.min(x, maxX)) + 'px';
      windowEl.style.top = Math.max(0, Math.min(y, maxY)) + 'px';
    });

    document.addEventListener('mouseup', () => {
      isDragging = false;
    });
  }

  // ========== TASKBAR ==========
  function addTaskbarItem(windowId, windowEl) {
    const container = document.getElementById('taskbar-windows');
    const title = windowEl.querySelector('.window-title')?.textContent?.trim() || windowId;

    const item = document.createElement('button');
    item.className = 'taskbar-item active';
    item.dataset.window = windowId;
    item.textContent = title;
    item.addEventListener('click', () => {
      const state = openWindows.get(windowId);
      if (!state) return;

      if (state.minimized) {
        openWindow(windowId); // restore
      } else if (windowEl.classList.contains('focused')) {
        minimizeWindow(windowId);
      } else {
        focusWindow(windowEl);
      }
    });

    container.appendChild(item);
  }

  function removeTaskbarItem(windowId) {
    const item = document.querySelector(`.taskbar-item[data-window="${windowId}"]`);
    item?.remove();
  }

  function updateTaskbarItem(windowId, minimized) {
    const item = document.querySelector(`.taskbar-item[data-window="${windowId}"]`);
    if (item) {
      item.classList.toggle('active', !minimized);
    }
  }

  // ========== TYPEWRITER EFFECT ==========
  function typewriterEffect(elementId, text) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.textContent = '';
    el.style.borderRight = '2px solid var(--pixel-green)';

    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        el.textContent += text[i];
        i++;
      } else {
        clearInterval(interval);
        // Keep cursor blinking for a bit, then remove
        setTimeout(() => {
          el.style.borderRight = 'none';
        }, 2000);
      }
    }, 30);
  }

  // ========== TERMINAL ==========
  function setupTerminal() {
    const input = document.getElementById('terminal-input');
    const output = document.getElementById('terminal-output');
    if (!input || !output) return;

    const commands = {
      help: () => [
        { text: 'Available commands:', class: 'info' },
        { text: '  help      — Show this message' },
        { text: '  about     — About Eric' },
        { text: '  skills    — List skills' },
        { text: '  social    — Social links' },
        { text: '  clear     — Clear terminal' },
        { text: '  echo <msg> — Echo a message' },
        { text: '  date      — Show current date' },
        { text: '  whoami    — Who are you?' },
        { text: '  sudo      — Try it ;)' },
        { text: '  hack      — ???' },
        { text: '  theme     — Toggle color theme' },
        { text: '  matrix    — Enter the Matrix' },
      ],
      about: () => [
        { text: 'Eric Jiang — Student / Creator / Gamer / Geek', class: 'success' },
        { text: "A middle school student who loves tech, games, and building cool stuff." },
      ],
      skills: () => [
        { text: '< Code />', class: 'info' },
        { text: '  HTML/CSS ████████░░ Lv.8' },
        { text: '  JavaScript ██████░░░░ Lv.6' },
        { text: '  Python █████░░░░░ Lv.5' },
        { text: '< Design />', class: 'info' },
        { text: '  Figma ███████░░░ Lv.7' },
        { text: '  Pixel Art ██████░░░░ Lv.6' },
      ],
      social: () => [
        { text: 'Find me on:', class: 'info' },
        { text: '  GitHub   — github.com/ericjiang' },
        { text: '  Bilibili — space.bilibili.com/ericjiang' },
        { text: '  Email    — hello@ericjiang.dev' },
        { text: '  WeChat   — (open Social window for QR)' },
      ],
      clear: () => {
        output.innerHTML = '';
        return [];
      },
      date: () => [
        { text: new Date().toLocaleString(), class: 'success' },
      ],
      whoami: () => [
        { text: 'visitor@eric-os', class: 'success' },
      ],
      sudo: () => [
        { text: 'Nice try! Permission denied.', class: 'error' },
      ],
    };

    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;

      const raw = input.value.trim();
      input.value = '';
      if (!raw) return;

      // Echo the command
      addTerminalLine(`eric@portfolio:~$ ${raw}`, '');

      const parts = raw.split(/\s+/);
      const cmd = parts[0].toLowerCase();
      const args = parts.slice(1).join(' ');

      if (cmd === 'echo') {
        addTerminalLine(args || '', '');
      } else if (commands[cmd]) {
        const lines = commands[cmd]();
        lines.forEach(l => addTerminalLine(l.text, l.class || ''));
      } else {
        addTerminalLine(`Command not found: ${cmd}. Type "help" for available commands.`, 'error');
      }

      // Add spacing
      addTerminalLine('', '');

      // Scroll to bottom
      output.scrollTop = output.scrollHeight;
    });
  }

  function addTerminalLine(text, className) {
    const output = document.getElementById('terminal-output');
    const line = document.createElement('div');
    line.className = 'terminal-line' + (className ? ` ${className}` : '');
    line.textContent = text;
    output.appendChild(line);
  }

  // ========== SKILL BLOCKS ANIMATION ==========
  function animateSkillBlocks(windowEl) {
    const rows = windowEl.querySelectorAll('.skill-row');
    rows.forEach((row, rowIdx) => {
      const level = parseInt(row.dataset.level) || 0;
      const container = row.querySelector('.skill-blocks');
      container.innerHTML = '';

      // Create 10 blocks
      for (let i = 0; i < 10; i++) {
        const block = document.createElement('div');
        block.className = 'skill-block';
        container.appendChild(block);

        // Fill up to level with staggered delay
        if (i < level) {
          setTimeout(() => {
            block.classList.add('filled');
          }, rowIdx * 150 + i * 60);
        }
      }
    });
  }

  // ========== ENTRANCE ANIMATIONS ==========
  function triggerEntranceAnimations() {
    // Stagger desktop icons
    const icons = document.querySelectorAll('.desktop-icon');
    icons.forEach((icon, i) => {
      setTimeout(() => {
        icon.classList.add('entered');
        icon.style.animationDelay = '0s';
      }, 100 + i * 120);
    });

    // Taskbar slide in
    const taskbar = document.querySelector('.taskbar');
    setTimeout(() => {
      taskbar.classList.add('entered');
    }, 100 + icons.length * 120);
  }

  // ========== WECHAT QR ==========
  function setupWeChat() {
    const wechatCard = document.getElementById('social-wechat');
    const qrModal = document.getElementById('qr-modal');
    const qrClose = qrModal?.querySelector('.qr-close');

    wechatCard?.addEventListener('click', () => {
      qrModal?.classList.remove('hidden');
    });

    qrClose?.addEventListener('click', () => {
      qrModal?.classList.add('hidden');
    });
  }

  // ========== TASKBAR DRAG REORDER ==========
  function setupTaskbarDrag() {
    const container = document.getElementById('taskbar-windows');
    if (!container) return;

    let dragItem = null;
    let dragStartX = 0;

    container.addEventListener('mousedown', (e) => {
      const item = e.target.closest('.taskbar-item');
      if (!item) return;

      dragItem = item;
      dragStartX = e.clientX;
      item.style.opacity = '0.6';
      item.style.zIndex = '10';
      e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
      if (!dragItem) return;

      const items = [...container.querySelectorAll('.taskbar-item')];
      const dragIdx = items.indexOf(dragItem);

      // Find which item we're hovering over
      for (let i = 0; i < items.length; i++) {
        if (i === dragIdx) continue;
        const rect = items[i].getBoundingClientRect();
        const midX = rect.left + rect.width / 2;

        if (e.clientX < midX && i < dragIdx) {
          container.insertBefore(dragItem, items[i]);
          break;
        } else if (e.clientX > midX && i > dragIdx) {
          container.insertBefore(dragItem, items[i].nextSibling);
          break;
        }
      }
    });

    document.addEventListener('mouseup', () => {
      if (dragItem) {
        dragItem.style.opacity = '';
        dragItem.style.zIndex = '';
        dragItem = null;
      }
    });
  }

  // ========== DESKTOP PET ==========
  function setupDesktopPet() {
    const pet = document.getElementById('desktop-pet');
    const bubble = document.getElementById('pet-bubble');
    if (!pet || !bubble) return;

    const desktop = document.getElementById('desktop');
    const phrases = [
      'Hello!', 'Meow~', '*purr*', 'Nice code!',
      'Feed me pixels!', 'Zzz...', '01101101',
      'Bug found!', '*stretch*', 'Click me!',
      'I love CSS!', 'npm run pet', ':3',
    ];

    let petX = 100;
    let direction = 1; // 1 = right, -1 = left
    let isWalking = false;
    let bubbleTimeout = null;

    // Flip sprite when going left
    function updateDirection() {
      pet.style.transform = direction === -1 ? 'scaleX(-1)' : 'scaleX(1)';
    }

    // Walk to a random position
    function walk() {
      if (isWalking) return;
      isWalking = true;

      const maxX = (desktop?.clientWidth || window.innerWidth) - 60;
      const targetX = Math.floor(Math.random() * maxX);
      const distance = Math.abs(targetX - petX);
      const duration = distance * 20; // ~20ms per pixel

      direction = targetX > petX ? 1 : -1;
      updateDirection();

      pet.classList.add('walking');
      pet.style.transition = `left ${duration}ms linear`;
      pet.style.left = targetX + 'px';
      petX = targetX;

      setTimeout(() => {
        pet.classList.remove('walking');
        pet.style.transition = 'none';
        isWalking = false;
        idle();
      }, duration);
    }

    // Random idle action
    function idle() {
      const idleTime = 2000 + Math.random() * 4000;
      const action = Math.random();

      if (action < 0.2) {
        // Jump
        pet.style.transition = 'transform 0.15s ease';
        pet.style.transform = (direction === -1 ? 'scaleX(-1) ' : '') + 'translateY(-12px)';
        setTimeout(() => {
          pet.style.transform = direction === -1 ? 'scaleX(-1)' : 'scaleX(1)';
        }, 200);
      } else if (action < 0.4) {
        // Show a random bubble
        showBubble(phrases[Math.floor(Math.random() * phrases.length)]);
      }

      setTimeout(walk, idleTime);
    }

    // Show speech bubble
    function showBubble(text) {
      if (bubbleTimeout) clearTimeout(bubbleTimeout);
      bubble.textContent = text;
      bubble.classList.remove('hidden');
      bubbleTimeout = setTimeout(() => {
        bubble.classList.add('hidden');
      }, 2500);
    }

    // Click handler — open pet interaction window
    pet.addEventListener('click', () => {
      showBubble('Come play!');
      openWindow('pet');
    });

    // Start after a delay
    setTimeout(walk, 2000);

    // Pet interaction window logic
    setupPetInteraction();
  }

  // ========== PET INTERACTION WINDOW ==========
  function setupPetInteraction() {
    const petLog = document.getElementById('pet-log');
    const petMood = document.getElementById('pet-mood');
    const happinessBar = document.getElementById('pet-happiness');
    const energyBar = document.getElementById('pet-energy');

    let happiness = 80;
    let energy = 60;

    const reactions = {
      feed: [
        'Nom nom nom!', 'Yummy pixels!', 'More please!',
        '*happy munching*', 'Best food ever!',
      ],
      play: [
        'Wheee!', '*chases laser*', 'So fun!',
        '*jumps around*', 'Again! Again!',
      ],
      pet: [
        '*purrrr*', 'So soft...', '*nuzzles*',
        'More scratches!', '*happy meow*',
      ],
      sleep: [
        'Zzz...', '*yawn*', 'So sleepy...',
        '*curls up*', 'Good night...',
      ],
    };

    const moods = [
      { min: 0, label: 'Sad', color: 'var(--pixel-red)' },
      { min: 30, label: 'Okay', color: 'var(--pixel-yellow)' },
      { min: 60, label: 'Happy', color: 'var(--pixel-green)' },
      { min: 85, label: 'Ecstatic!', color: 'var(--pixel-pink)' },
    ];

    function updateUI() {
      happiness = Math.max(0, Math.min(100, happiness));
      energy = Math.max(0, Math.min(100, energy));

      if (happinessBar) happinessBar.style.width = happiness + '%';
      if (energyBar) energyBar.style.width = energy + '%';

      const mood = [...moods].reverse().find(m => happiness >= m.min);
      if (petMood && mood) {
        petMood.textContent = 'Mood: ' + mood.label;
        petMood.style.color = mood.color;
      }
    }

    function addPetLog(text, isReaction) {
      if (!petLog) return;
      const line = document.createElement('div');
      line.className = 'pet-log-line' + (isReaction ? ' reaction' : '');
      line.textContent = text;
      petLog.appendChild(line);
      petLog.scrollTop = petLog.scrollHeight;
    }

    // Action buttons
    document.querySelectorAll('.pet-action-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        const list = reactions[action];
        const reaction = list[Math.floor(Math.random() * list.length)];

        switch (action) {
          case 'feed':
            happiness += 10;
            energy += 15;
            addPetLog('You fed the cat.', false);
            break;
          case 'play':
            happiness += 15;
            energy -= 20;
            addPetLog('You played with the cat.', false);
            break;
          case 'pet':
            happiness += 12;
            energy += 5;
            addPetLog('You pet the cat.', false);
            break;
          case 'sleep':
            happiness += 5;
            energy += 30;
            addPetLog('The cat takes a nap.', false);
            break;
        }

        addPetLog(reaction, true);
        updateUI();

        // Show bubble on desktop pet too
        const bubble = document.getElementById('pet-bubble');
        if (bubble) {
          bubble.textContent = reaction;
          bubble.classList.remove('hidden');
          setTimeout(() => bubble.classList.add('hidden'), 2500);
        }
      });
    });

    // Slowly decrease stats over time
    setInterval(() => {
      happiness -= 1;
      energy -= 2;
      updateUI();
    }, 30000);

    updateUI();
  }

  return { init };
})();
