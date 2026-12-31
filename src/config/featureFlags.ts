/**
 * Global feature flags for PadelPulse.
 *
 * Keep Samsung Now Bar (Live Updates), Android Auto, Watch 4, and Bluetooth
 * car/watch MediaSession bridge features encapsulated behind this flag so they
 * can be re-enabled cleanly in a future release without surfacing experimental
 * or hardware-specific controls in the web/PWA experience.
 */
export const ENABLE_LIVE_BAR_AND_AUTO = false;
