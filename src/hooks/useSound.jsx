import { useSyncExternalStore } from 'react';
import { audio, play } from '../lib/audio.js';

export function useSound() {
  const on = useSyncExternalStore(audio.subscribe, () => audio.on);
  return { on, play, toggle: () => audio.set(!audio.on) };
}
