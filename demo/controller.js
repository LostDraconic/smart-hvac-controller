// Discrete-time model of the PIR demonstration. One tick represents one second.
// Commands at a time boundary change the output immediately, without adding time.
function createController() {
  const state = {
    time: 0, room: 76, target: 72, mode: 'auto', delay: 15,
    lastMotion: null, occupied: false, fan: false, automatic: false,
    baseline: false, avoided: 0
  };

  function thermostat(wasOn) {
    // Use the setpoint as the rising edge and a 1 °F lower falling edge.
    return wasOn ? state.room > state.target - 1 : state.room >= state.target;
  }

  function evaluate() {
    state.occupied = state.lastMotion !== null &&
      state.time - state.lastMotion < state.delay;
    if (!state.occupied) state.lastMotion = null;
    state.baseline = thermostat(state.baseline);
    state.automatic = state.occupied && thermostat(state.automatic);
    state.fan = state.mode === 'auto' ? state.automatic : state.mode === 'on';
    return { ...state };
  }

  function change(settings) {
    for (const [key, value] of Object.entries(settings)) {
      if (key === 'mode' && ['auto', 'on', 'off'].includes(value)) continue;
      if (['room', 'target'].includes(key) && Number.isFinite(value)) continue;
      if (key === 'delay' && Number.isInteger(value) && value > 0) continue;
      throw new RangeError('Invalid setting: ' + key);
    }
    Object.assign(state, settings);
    return evaluate();
  }

  function motion() {
    state.lastMotion = state.time;
    return evaluate();
  }

  function advance(seconds) {
    if (!Number.isSafeInteger(seconds) || seconds < 0) throw new RangeError('Invalid interval');
    for (let i = 0; i < seconds; i++) {
      // Count the interval just completed, then check for timeout at its end.
      if (state.mode === 'auto' && !state.occupied && state.baseline)
        state.avoided++;
      state.time++;
      evaluate();
    }
    return evaluate();
  }

  return { read: evaluate, change, motion, advance };
}

function estimate(seconds, watts = 1000, rate = 0.20) {
  if (![seconds, watts, rate].every(n => Number.isFinite(n) && n >= 0))
    throw new RangeError('Expected nonnegative time, power and price');
  const kWh = seconds * watts / 3600000;
  return { kWh, cost: kWh * rate };
}

if (typeof module !== 'undefined') module.exports = { createController, estimate };
