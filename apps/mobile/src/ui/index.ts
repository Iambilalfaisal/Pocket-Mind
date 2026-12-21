// Theme tokens (light/dark) and the small set of shared components every screen uses.
// Not responsible for any feature's behaviour or wording: text always comes in as props.
export { AuroraBackground } from './components/AuroraBackground';
export { Badge } from './components/Badge';
export { Button } from './components/Button';
export { ErrorBanner } from './components/ErrorBanner';
export { FadeInView } from './components/FadeInView';
export { Orb } from './components/Orb';
export type { OrbState } from './components/Orb';
export { ProgressBar } from './components/ProgressBar';
export { Screen } from './components/Screen';
export { SCREEN_HEADER_HEIGHT, ScreenHeader } from './components/ScreenHeader';
export { SegmentedControl } from './components/SegmentedControl';
export { TabIcon } from './components/TabIcon';
export { TypingDots } from './components/TypingDots';
export { motion, staggerDelay } from './motion/motion';
export { useLoopValue } from './motion/useLoopValue';
export { usePressScale } from './motion/usePressScale';
export { useReducedMotion } from './motion/useReducedMotion';
export { fontSize, minTouchSize, monoFont, radius, spacing } from './theme/tokens';
export type { ThemeColors } from './theme/tokens';
export { useTheme } from './theme/useTheme';
