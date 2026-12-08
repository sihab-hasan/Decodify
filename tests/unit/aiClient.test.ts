import { afterEach, describe, expect, it, vi } from 'vitest';
import { askJson, askLines } from '@/ai/client';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('optional AI dialogue client', () => {
  it('parses a short line response from an OpenAI-compatible gateway', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ choices: [{ message: { content: 'Restore the beacon.\nWatch the Fray Bulb.' } }] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    ));

    await expect(askLines('Give me two lines.')).resolves.toEqual([
      'Restore the beacon.',
      'Watch the Fray Bulb.',
    ]);
  });

  it('returns null when a JSON response fails its shape guard', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ choices: [{ message: { content: '{"title":42}' } }] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    ));

    await expect(
      askJson('Return a title.', (value): value is { title: string } =>
        typeof (value as { title?: unknown })?.title === 'string',
      ),
    ).resolves.toBeNull();
  });

  it('returns null on a gateway failure without throwing', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    await expect(askLines('Hello')).resolves.toBeNull();
  });
});
