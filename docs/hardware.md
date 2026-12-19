# Inside the prototype

[Project overview](../README.md) · [Validation](validation.md)

The UNO R4 WiFi combines one selected occupancy signal with the room temperature. The OLED gives local feedback, so someone beside the enclosure can check the controller while a second person operates the dashboard.

![Team block diagram of sensor inputs, selectable occupancy source, Arduino, dashboard, OLED and fan driver](../assets/architecture.png)

## Signal paths

| Connection | Interface | Function |
| --- | --- | --- |
| TMP117 and OLED | Shared I²C, SDA and SCL | Read room temperature and display temperature and occupancy. |
| PIR motion sensor | D2, digital input | Retrigger the vacancy timer while motion is detected. |
| DFRobot C4001 | Serial1, D0 RX and D1 TX | Evaluate presence as an alternative to PIR. |
| Fan driver | D9, digital output | Command the MOSFET that switches the 5 V brushless fan. |
| Browser dashboard | USB serial or local Wi-Fi | Send overrides and settings, then receive temperature, occupancy and fan status. |

The pin labels below come from the team's design sketch. The 330 Ω resistor is in the gate path, and the 10 kΩ resistor connects the gate to the 5 V rail. The drawing records the prototype connections. It omits the MOSFET part number and detailed power wiring, so it is insufficient for reproducing the driver from scratch.

<img src="../assets/circuit.png" width="680" alt="Hand-drawn UNO wiring diagram with shared I²C, pin 2 PIR input, Serial1 and pin 9 fan driver">

## Mechanical changes

The first lid used screws. A sliding lid gave us faster access to the battery, jumpers and sensors between trials. We put the TMP117 beside air slots, exposed the PIR lens on the front and placed the radar behind a thin wall. A separate housing held the single demonstration fan.

![Original screw-mounted case and revised sliding-lid enclosure in CAD](../assets/enclosure.png)

[Inspect the annotated interior photograph](../assets/interior.jpg)

## Dashboard

The original dashboard ran locally in a browser. The user could select a live sensor over USB or the Arduino's Wi-Fi network, or exercise the interface with simulated inputs. The prototype used **one occupancy source at a time**. Combining the readings from both sensors remained a proposed experiment.

![Original dashboard in simulation mode with a 76 °F room and selectable occupancy inputs](../assets/dashboard.png)

The screenshot above shows an adjustable 10-second setting in simulation. We used 15 seconds for the physical demo. The controls below show a 72 °F target with automatic cooling enabled.

![Dashboard cooling controls with Automatic selected and cooling on](../assets/control.png)

The [offline simulation](../demo/index.html) models the PIR path only. It has no USB or Wi-Fi connection.
