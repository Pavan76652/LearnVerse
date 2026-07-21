import type { PlatformSettings } from '@learnverse/types';
import {
  loadPlatformSettings,
  resetPlatformSettings,
  savePlatformSettings,
} from '../lib/platform-settings-storage';

/**
 * Platform settings client.
 *
 * Persists locally today so the admin Settings page works without a backend.
 * Swap these implementations for HTTP calls when a platform-settings API lands —
 * the page and components stay unchanged.
 */
export async function getPlatformSettings(): Promise<PlatformSettings> {
  return loadPlatformSettings();
}

export async function updatePlatformSettings(
  settings: PlatformSettings,
): Promise<PlatformSettings> {
  return savePlatformSettings(settings);
}

export async function resetPlatformSettingsToDefaults(): Promise<PlatformSettings> {
  return resetPlatformSettings();
}
