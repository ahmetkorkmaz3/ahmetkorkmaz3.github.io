// Takes the parts of a 3D model apart and puts them together again.
// The GLB file has one animation. The button and the slider set its time.
(function () {
  var root = document.querySelector('.viewer[data-seconds]');
  if (!root) return;
  var viewer = root.querySelector('model-viewer');
  var controls = root.querySelector('.assembly');
  var button = controls.querySelector('button');
  var slider = controls.querySelector('input');
  var numbers = function (name) { return root.getAttribute(name).split(' ').map(Number); };
  var seconds = Number(root.getAttribute('data-seconds'));
  var distance = numbers('data-distance');
  var target = numbers('data-target');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var progress = 0; // 0: put together, 1: taken apart
  var goal = 0;
  var frame = 0;
  var last = 0;

  var draw = function () {
    // The animation loops, so its exact end shows the first frame again.
    viewer.currentTime = progress * (seconds - 0.001);
    var orbit = viewer.getCameraOrbit();
    var radius = distance[0] + (distance[1] - distance[0]) * progress;
    viewer.cameraOrbit = orbit.theta + 'rad ' + orbit.phi + 'rad ' + radius + 'm';
    viewer.cameraTarget = target.map(function (v) { return v * progress + 'm'; }).join(' ');
    viewer.toggleAttribute('data-apart', progress > 0.95);
    slider.value = Math.round(progress * 1000);
  };

  var setGoal = function (value) {
    goal = value;
    button.textContent = goal ? 'Put together' : 'Take apart';
    // The model stands still while the parts are apart, so the labels stay readable.
    viewer.autoRotate = !goal && !calm.matches;
  };

  var step = function (now) {
    var change = Math.min(now - last, 50) / 1000 / seconds;
    last = now;
    progress = goal ? Math.min(progress + change, 1) : Math.max(progress - change, 0);
    // Turn the model back to the front while the parts move.
    var turn = viewer.turntableRotation;
    if (goal) viewer.resetTurntableRotation(progress === 1 ? 0 : Math.atan2(Math.sin(turn), Math.cos(turn)) * 0.92);
    draw();
    frame = progress === goal ? 0 : requestAnimationFrame(step);
  };

  button.addEventListener('click', function () {
    setGoal(goal ? 0 : 1);
    if (calm.matches) {
      progress = goal;
      viewer.resetTurntableRotation(0);
      draw();
    } else if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(step);
    }
  });

  slider.addEventListener('input', function () {
    cancelAnimationFrame(frame);
    frame = 0;
    progress = slider.value / 1000;
    setGoal(progress > 0 ? 1 : 0);
    draw();
  });

  var ready = function () {
    viewer.animationName = viewer.availableAnimations[0];
    if (calm.matches) viewer.autoRotate = false;
    controls.hidden = false;
  };
  if (viewer.loaded) ready();
  else viewer.addEventListener('load', ready, { once: true });
})();
