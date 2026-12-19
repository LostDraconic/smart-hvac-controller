#pragma once
#include <stdint.h>

// Hardware-independent reconstruction of the PIR control loop.
// The caller supplies a monotonic millisecond tick and a valid TMP117 reading.
// Temperatures use tenths of a degree Fahrenheit. True means request cooling,
// independent of the polarity of the physical fan driver.
namespace hvac {
enum class Mode { Auto, ManualOn, ManualOff };

struct Output {
    bool occupied;
    bool fan;
};

class PirController {
    uint32_t lastMotionMs = 0;
    bool occupied = false;
    bool automatic = false;

public:
    constexpr Output update(uint32_t nowMs, bool motion, int roomF10,
                            int setpointF10, Mode mode = Mode::Auto,
                            uint32_t delayMs = 15000) {
        if (motion) {
            lastMotionMs = nowMs;
            occupied = true;
        }
        // Unsigned subtraction keeps the elapsed time correct across tick wrap.
        if (occupied && uint32_t(nowMs - lastMotionMs) >= delayMs) {
            occupied = false;
        }

        if (!occupied || roomF10 <= setpointF10 - 10) {
            automatic = false;
        } else if (roomF10 >= setpointF10) {
            automatic = true;
        }

        // A manual command changes the output without overwriting the thermostat.
        return {occupied, mode == Mode::Auto ? automatic : mode == Mode::ManualOn};
    }
};
}  // namespace hvac
