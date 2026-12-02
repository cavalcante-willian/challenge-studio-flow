import { type Stamp } from '@/domain/scene/stamp/Stamp';
import { type Instant } from '@/domain/time/instant/Instant';

/** O carimbo de um momento que o sistema registrou. */
export const recordedStamp = (instant: Instant): Stamp => ({
  asText: () => instant,
});
