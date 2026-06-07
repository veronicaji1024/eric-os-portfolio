/**
 * Pixel Starfield — tiny square stars that twinkle and drift slowly
 */
const Starfield = (() => {
  let canvas, ctx;
  let stars = [];
  const STAR_COUNT = 80;
  let animId = null;

  function init() {
    canvas = document.getElementById('starfield');
    if (!canvas) return;
    ctx = canvas.getContext('2d');

    resize();
    window.addEventListener('resize', resize);

    // Create stars
    for (let i = 0; i < STAR_COUNT; i++) {
      stars.push(createStar());
    }

    animate();
  }

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createStar() {
    const size = Math.random() > 0.8 ? 3 : Math.random() > 0.5 ? 2 : 1;
    return {
      x: Math.random() * (canvas?.width || window.innerWidth),
      y: Math.random() * (canvas?.height || window.innerHeight),
      size: size,
      alpha: Math.random() * 0.6 + 0.2,
      twinkleSpeed: Math.random() * 0.02 + 0.005,
      twinklePhase: Math.random() * Math.PI * 2,
      driftX: (Math.random() - 0.5) * 0.15,
      driftY: Math.random() * 0.08 + 0.02,
      // Color: mostly white/blue, some green or pink
      color: pickStarColor(),
    };
  }

  function pickStarColor() {
    const r = Math.random();
    if (r < 0.5) return { r: 200, g: 220, b: 255 }; // blue-white
    if (r < 0.7) return { r: 180, g: 255, b: 200 }; // green-white
    if (r < 0.85) return { r: 255, g: 200, b: 230 }; // pink-white
    return { r: 255, g: 240, b: 180 }; // warm-white
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const star of stars) {
      // Twinkle
      star.twinklePhase += star.twinkleSpeed;
      const flicker = Math.sin(star.twinklePhase) * 0.3 + 0.7;
      const a = star.alpha * flicker;

      // Drift
      star.x += star.driftX;
      star.y += star.driftY;

      // Wrap around
      if (star.y > canvas.height) { star.y = -star.size; star.x = Math.random() * canvas.width; }
      if (star.x < -star.size) star.x = canvas.width;
      if (star.x > canvas.width) star.x = -star.size;

      // Draw pixel square
      ctx.fillStyle = `rgba(${star.color.r}, ${star.color.g}, ${star.color.b}, ${a})`;
      ctx.fillRect(Math.floor(star.x), Math.floor(star.y), star.size, star.size);
    }

    animId = requestAnimationFrame(animate);
  }

  function start() {
    if (!animId) init();
  }

  function stop() {
    if (animId) {
      cancelAnimationFrame(animId);
      animId = null;
    }
  }

  return { init, start, stop };
})();
