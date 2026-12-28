/** Microphone sound as the 16 kHz mono WAV that Saaras takes. Browsers record WebM or MP4 instead. */
const RATE = 16_000;

export async function toWav(recording: Blob): Promise<File> {
  const probe = new OfflineAudioContext(1, 1, RATE);
  // Decoding also resamples to the context's rate.
  const sound = await probe.decodeAudioData(await recording.arrayBuffer());
  return new File([encodeWav(sound.getChannelData(0))], "voice-memo.wav", { type: "audio/wav" });
}

export function encodeWav(samples: Float32Array): ArrayBuffer {
  const bytes = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(bytes);
  const tag = (at: number, word: string) => [...word].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  tag(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  tag(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, RATE, true);
  view.setUint32(28, RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  tag(36, "data");
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 0x7fff, true));
  return bytes;
}
