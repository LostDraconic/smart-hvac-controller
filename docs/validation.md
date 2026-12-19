# Bench results and open questions

[Project overview](../README.md) · [Hardware walkthrough](hardware.md)

## What happened on the bench

| Check | Observation | What it establishes |
| --- | --- | --- |
| Walk in front of the PIR with the room above target | The fan switched on in Automatic mode. | The sensor, controller and fan driver worked together. |
| Compare TMP117 readings with the room thermostat | The readings were consistent in the test room. | A basic cross-check. We did not establish an error bound. |
| Change the fan command from the dashboard | Manual commands overrode automatic operation. | The user could directly control the fan. |
| Watch the C4001 while room occupancy stayed constant | The reported state changed repeatedly. | We could not rely on that configuration for the demo. The cause remains open. |

These are qualitative observations from the team report and final demonstration. We did not measure a detection accuracy, false-shutoff rate or net energy reduction.

## How the dashboard estimated savings

![Simulated dashboard showing avoided runtime, energy, cost and user-entered assumptions](../assets/estimate.png)

The dashboard used a temperature-only thermostat as a baseline. If the baseline called for cooling while occupancy control kept the fan off, the difference contributed to avoided runtime.

| Quantity | Calculation | Result |
| --- | --- | --- |
| Avoided runtime | (2 × 60 + 24) / 3,600 | 0.040 h |
| Avoided energy | 1.000 kW × 0.040 h | 0.040 kWh |
| Avoided cost | 0.040 kWh × $0.20/kWh | $0.008 |

The screenshot shows 0.0401 kWh. The table uses the displayed time rounded to whole seconds. The 1 kW assumption represents a hypothetical cooling load. We did not measure the 5 V fan drawing that power.

The original interface also counted certain Manual Off intervals. The offline model excludes both manual modes to isolate the effect of occupancy. It uses the same 1 °F band for the temperature-only baseline and automatic control, starts cooling at the setpoint and stops one degree below. A new motion event resets the timer. In the model the timer expires exactly at the selected delay.

## Next experiment

A missed motion event and an empty room can produce the same PIR output. To distinguish them, repeat three scenarios for each sensor using the same mounting position, room temperature and setpoint.

1. **Seated occupant.** Stay at a desk with little movement. Count false shutoffs per occupied hour and log time to the first one.
2. **Shared room.** Have one person leave while another stays seated. Record each false vacancy and its duration.
3. **Empty room.** Record the time from the last exit to fan shutoff, then count false restarts.

Compare the raw sensor state, the delayed occupancy decision and the fan command against a timestamped observer log. Sweep the delay to measure the tradeoff between false shutoffs and extra runtime. For net energy, compare metered cooling cycles under matched conditions, including controller power and the cooldown after someone returns.

## Run the model tests

From the repository root, use Node.js 18 or newer for the browser logic and a C++14 compiler for the embedded example. Neither suite needs a board or third-party packages.

```sh
node --test tests/controller.test.js
c++ -std=c++14 -Wall -Wextra -fsyntax-only tests/pir_controller.cpp
```

The [JavaScript tests](../tests/controller.test.js) cover thresholds, timer resets, override priority, settings and the energy calculation. The [C++ tests](../tests/pir_controller.cpp) use compile-time assertions, including a timer that crosses the 32-bit tick rollover. A successful C++ check produces no output.

The [C++ model](../model/pir_controller.hpp) expects a millisecond tick, a motion input and valid temperatures in tenths of a degree Fahrenheit. For example, 760 represents 76 °F. It returns an occupancy decision and a logical fan request. The caller handles sensor reads, electrical output polarity and communication.
