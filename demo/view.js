const element = id => document.getElementById(id);
const show = (id, value) => { element(id).textContent = value; };
const degrees = n => n + ' °F';
let controller = createController();

function render(s) {
  for (const key of ['room', 'target', 'delay', 'mode']) element(key).value = s[key];
  show('roomValue', degrees(s.room));
  show('targetValue', degrees(s.target));
  show('delayValue', s.delay + ' s');
  show('time', 't + ' + s.time + ' s');
  show('status', s.fan ? 'Running' : 'Stopped');
  element('fan').classList.toggle('on', s.fan);
  let reason;
  if (s.mode !== 'auto') reason = 'Manual override controls the fan while occupancy tracking continues.';
  else if (!s.occupied) reason = 'No recent motion. Cooling is disabled even if the room is warm.';
  else if (s.room >= s.target) reason = 'Recent motion and a warm room call for cooling.';
  else if (s.room <= s.target - 1) reason = 'The room has reached the lower cutoff.';
  else reason = 'Inside the 1 °F band, the controller holds its previous automatic command.';
  show('reason', reason);
  const left = s.occupied ? s.delay - (s.time - s.lastMotion) : 0;
  show('presence', s.occupied ? 'Occupied' : 'Vacant');
  show('remaining', left + ' s remaining');
  element('bar').style.width = (100 * left / s.delay) + '%';
  show('baseline', s.baseline ? 'Cooling' : 'Idle');
  show('upper', degrees(s.target));
  show('lower', degrees(s.target - 1));
  const { kWh, cost } = estimate(s.avoided);
  show('avoided', Math.floor(s.avoided / 60) + ' min ' + s.avoided % 60 + ' s');
  show('energy', kWh.toFixed(4) + ' kWh');
  show('cost', '$' + cost.toFixed(4));
}

for (const key of ['room', 'target', 'delay', 'mode']) {
  element(key).addEventListener('input', event => {
    const value = event.target.value;
    render(controller.change({ [key]: key === 'mode' ? value : Number(value) }));
  });
}
for (const button of document.querySelectorAll('[data-step]')) {
  button.onclick = () => render(controller.advance(Number(button.dataset.step)));
}
element('motion').onclick = () => render(controller.motion());
element('reset').onclick = () => {
  controller = createController();
  render(controller.read());
};
element('example').onclick = () => {
  controller = createController();
  controller.motion();
  render(controller.advance(15 + 144));
};
render(controller.read());
