#include "../model/pir_controller.hpp"

using hvac::Mode;
using hvac::PirController;

constexpr bool temperatureCycle() {
    PirController c;
    return !c.update(0, false, 760, 720).fan &&
           !c.update(100, true, 715, 720).fan &&
            c.update(200, false, 720, 720).fan &&
            c.update(300, false, 715, 720).fan &&
           !c.update(400, false, 710, 720).fan;
}

constexpr bool retriggerAcrossWrap() {
    PirController c;
    const uint32_t t = 0xfffffff0u;
    c.update(t - 10000u, true, 760, 720);
    c.update(t, true, 760, 720);
    return c.update(t + 14999u, false, 760, 720).fan &&
          !c.update(t + 15000u, false, 760, 720).occupied &&
          !c.update(t + 15001u, false, 760, 720, Mode::Auto, 30000).fan;
}

constexpr bool overrides() {
    PirController c;
    return !c.update(0, true, 760, 720, Mode::ManualOff).fan &&
            c.update(1, false, 760, 720).fan &&
            c.update(16000, false, 760, 720, Mode::ManualOn).fan &&
           !c.update(16001, false, 760, 720).fan;
}

static_assert(temperatureCycle(), "Check threshold and hysteresis");
static_assert(retriggerAcrossWrap(), "Check motion timeout and tick wrap");
static_assert(overrides(), "Check manual override priority");
