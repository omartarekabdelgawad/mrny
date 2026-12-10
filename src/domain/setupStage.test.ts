import { describe, expect, it } from 'vitest';
import { getSetupStage } from './setupStage';

describe('getSetupStage', () => {
  it('waits for the offline files first, wherever the app was opened', () => {
    expect(getSetupStage({ installed: false, offlineReady: false })).toBe('saving');
    expect(getSetupStage({ installed: true, offlineReady: false })).toBe('saving');
  });

  it('asks for the install when still in the browser', () => {
    expect(getSetupStage({ installed: false, offlineReady: true })).toBe('install');
  });

  it('is ready when installed and saved offline', () => {
    expect(getSetupStage({ installed: true, offlineReady: true })).toBe('ready');
  });
});
