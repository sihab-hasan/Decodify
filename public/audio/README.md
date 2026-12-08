# Audio assets

The shipped Decodify build does not require external audio files. `src/systems/AudioManager.ts` synthesizes the ambient world score and gameplay cues with the Web Audio API, then applies the persisted master/music/SFX settings and mute state.

Optional licensed audio files may be added later through `AudioManager.loadOptional()` and `AudioManager.play()`. Keep the synthesized cues as a safe fallback so a missing file can never block boot or level completion. Record the source and license of every external file before distribution.
