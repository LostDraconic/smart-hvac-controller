# Smart HVAC | Occupancy-based fan control

**Niketh Nallamolu, Alejandro Rivera, Grace Eassa** · Electrical Engineering · Rensselaer Polytechnic Institute · Fall 2026

A thermostat can keep calling for cooling long after everyone leaves. Our team built a controller that checks both room temperature and occupancy before turning on a **5 V fan**. The fan stood in for a cooling system so we could test the controls on a bench.

![The assembled prototype with its OLED, PIR motion sensor and 5 V fan in separate printed housings](assets/exterior.jpg)

[Hardware walkthrough](docs/hardware.md) · [Test results](docs/validation.md) · [C++ control logic](model/pir_controller.hpp) · [Try the simulation](#try-the-simulation)

## Why we used PIR

I compared a passive infrared (PIR) motion sensor with a C4001 mmWave presence sensor. In our setup, the mmWave reading repeatedly flipped between occupied and vacant even when nobody entered or left. We used PIR for the final demonstration.

PIR introduced a different problem. Someone sitting at a desk can stop moving while the room is still occupied. I implemented a **15-second vacancy delay** so a brief gap between motion signals would keep the fan running. We chose that short interval for the demonstration. A seated-occupant trial is still needed to choose a practical timeout.

## One cooling cycle

The Arduino UNO R4 WiFi reads a TMP117 over I²C and drives the fan through a MOSFET. A **1 °F hysteresis band** keeps small temperature changes near the setpoint from repeatedly switching the fan.

| With a 72 °F setpoint | Fan command | Reason |
| --- | --- | --- |
| Motion detected at 76 °F | On | The room is occupied and warm. |
| Room cools to 71.5 °F with motion | Stays on | Temperature is still inside the hysteresis band. |
| Room reaches 71 °F | Off | Temperature has reached the lower cutoff. |
| Room warms to 72 °F with motion | On | The temperature reaches the setpoint again. |
| No new motion for 15 seconds | Off | The vacancy timer expires, even if the room is warm. |

*Illustrative sequence from the control model. The dashboard also lets a user force the fan on or off.*

<img src="assets/interior.jpg" alt="Open enclosure showing the Arduino, breadboard, PIR, mmWave sensor, temperature sensor, OLED and battery" width="720">

## What we demonstrated

We switched the fan automatically using PIR and temperature, overrode it from the dashboard, and checked live status on the OLED and dashboard. The [hardware walkthrough](docs/hardware.md) shows the circuit, enclosure revisions and user interface.

The dashboard compared cooling time against a temperature-only thermostat. At an assumed 1 kW, skipping 2 minutes 24 seconds of cooling corresponds to **0.040 kWh**. This is a calculated example. Measuring net savings would require a real HVAC load and a meter. [See the calculation and remaining tests](docs/validation.md).

## Try the simulation

[Download the project ZIP](https://github.com/LostDraconic/smart-hvac-controller/archive/refs/heads/main.zip), extract it and open [demo/index.html](demo/index.html) in a browser. It runs offline.

1. Click **Trigger motion**. At 76 °F the fan starts.
2. Click **+15 s**. The fan stops while the temperature-only baseline continues cooling.
3. Click **Load 2 min 24 s example** to reproduce the estimate above.

The [browser simulator](demo/controller.js) and [C++ model](model/pir_controller.hpp) recreate the documented behavior for this walkthrough. The team's original Arduino sketch and live dashboard source are unavailable. [Run the model tests](docs/validation.md#run-the-model-tests).

---

**Project team** · Niketh Nallamolu, Grace Eassa and Alejandro Rivera · Inventor’s Studio 1, RPI

I worked on concept selection, sensor evaluation, vacancy timing and the analysis of avoided cooling time. The photos, drawings and dashboard captures document our team prototype.
