export async function createRain(volume: number) {
  const context = new AudioContext();
  try {
    await context.resume();
    const length = context.sampleRate * 6;
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const samples = buffer.getChannelData(0);
    let low = 0;
    for (let i = 0; i < length; i++) {
      const noise = Math.random() * 2 - 1;
      low = low * 0.91 + noise * 0.09;
      samples[i] =
        (low * 0.8 + noise * 0.18) *
        (0.83 + 0.17 * Math.cos((2 * Math.PI * i) / length));
    }
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = buffer;
    source.loop = true;
    filter.type = "lowpass";
    filter.frequency.value = 3800;
    gain.gain.value = volume;
    source.connect(filter).connect(gain).connect(context.destination);
    source.start();
    return {
      pause: () => context.suspend(),
      resume: () => context.resume(),
      volume: (value: number) =>
        gain.gain.setTargetAtTime(value, context.currentTime, 0.04),
      stop: () => {
        source.stop();
        void context.close();
      },
    };
  } catch (error) {
    void context.close();
    throw error;
  }
}
