// Gobble Run — keyboard, mouse and touch input. The game reads edge events
// (jumpPressed, slidePressed) so a single tap is one jump, and held keys for
// the slide.

export function createInput(canvas) {
  const input = {
    jumpPressed: false,
    slideHeld: false,
    anyPressed: false,
    pausePressed: false,
    restartPressed: false,
    mutePressed: false,
  };

  function pressJump() {
    input.jumpPressed = true;
    input.anyPressed = true;
  }

  function onKeyDown(e) {
    if (e.repeat) return;
    const k = e.code;
    if (k === 'Space' || k === 'ArrowUp' || k === 'KeyW') {
      pressJump();
      e.preventDefault();
    } else if (k === 'ArrowDown' || k === 'KeyS') {
      input.slideHeld = true;
      input.anyPressed = true;
      e.preventDefault();
    } else if (k === 'KeyP' || k === 'Escape') {
      input.pausePressed = true;
    } else if (k === 'KeyR') {
      input.restartPressed = true;
      input.anyPressed = true;
    } else if (k === 'KeyM') {
      input.mutePressed = true;
    } else if (k === 'Enter') {
      input.anyPressed = true;
    }
  }

  function onKeyUp(e) {
    if (e.code === 'ArrowDown' || e.code === 'KeyS') input.slideHeld = false;
  }

  function onPointerDown(e) {
    // Clicking the top bar toggles mute; anywhere else jumps.
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    if (x > canvas.width - 120 && y < 64) {
      input.mutePressed = true;
      return;
    }
    pressJump();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  // The loop calls this after each frame so presses are consumed once.
  input.consumeEdges = function consumeEdges() {
    input.jumpPressed = false;
    input.pausePressed = false;
    input.restartPressed = false;
    input.mutePressed = false;
    input.anyPressed = false;
  };

  return input;
}
