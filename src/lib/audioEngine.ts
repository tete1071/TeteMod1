import Hls from 'hls.js';
import type { SoundscapeId } from '../types/tete';

class TeteAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private activeNodes: AudioNode[] = [];
  private currentType: 'none' | 'soundscape' | 'stream' = 'none';
  private htmlAudio: HTMLAudioElement | null = null;
  private hls: Hls | null = null;
  private freqData: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(64));
  private timeUpdateCb: ((current: number, duration: number) => void) | null = null;
  private endedCb: (() => void) | null = null;

  public onTimeUpdate(cb: ((current: number, duration: number) => void) | null): void {
    this.timeUpdateCb = cb;
  }

  public onEnded(cb: (() => void) | null): void {
    this.endedCb = cb;
  }

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.7;
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.84;
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
      this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private ensureHtmlAudio(): HTMLAudioElement {
    if (!this.htmlAudio) {
      const el = new Audio();
      el.preload = 'auto';
      el.addEventListener('timeupdate', () => {
        if (this.timeUpdateCb) {
          this.timeUpdateCb(el.currentTime || 0, Number.isFinite(el.duration) ? el.duration : 0);
        }
      });
      el.addEventListener('ended', () => {
        this.endedCb?.();
      });
      this.htmlAudio = el;
    }
    return this.htmlAudio;
  }

  public setVolume(value: number): void {
    const clamped = Math.max(0, Math.min(1, value));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.06);
    }
    if (this.htmlAudio) {
      this.htmlAudio.volume = clamped;
    }
  }

  public seekTo(seconds: number): void {
    if (this.htmlAudio && Number.isFinite(this.htmlAudio.duration) && this.htmlAudio.duration > 0) {
      this.htmlAudio.currentTime = Math.max(0, Math.min(this.htmlAudio.duration, seconds));
    }
  }

  public stopAll(): void {
    for (const node of this.activeNodes) {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Already stopped
      }
    }
    this.activeNodes = [];
    if (this.hls) {
      this.hls.destroy();
      this.hls = null;
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
      this.htmlAudio.removeAttribute('src');
      this.htmlAudio.load();
    }
    this.currentType = 'none';
  }

  private createNoiseBuffer(ctx: AudioContext, color: 'pink' | 'brown'): AudioBuffer {
    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      if (color === 'pink') {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.153852;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.016898;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
          b6 = white * 0.115926;
        }
      } else {
        let lastOut = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          data[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = data[i];
          data[i] *= 2.8;
        }
      }
    }
    return buffer;
  }

  public playSoundscape(id: SoundscapeId, volume: number): void {
    this.stopAll();
    if (id === 'none') return;

    const ctx = this.ensureContext();
    this.setVolume(volume);
    const out = this.masterGain!;
    const created: AudioNode[] = [];

    if (id === 'rain') {
      const noise = ctx.createBufferSource();
      noise.buffer = this.createNoiseBuffer(ctx, 'pink');
      noise.loop = true;
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 1150;
      band.Q.value = 0.55;
      const low = ctx.createBiquadFilter();
      low.type = 'lowpass';
      low.frequency.value = 2600;
      const g = ctx.createGain();
      g.gain.value = 0.55;
      noise.connect(band);
      band.connect(low);
      low.connect(g);
      g.connect(out);
      noise.start();
      created.push(noise, band, low, g);
    } else if (id === 'highway') {
      const noise = ctx.createBufferSource();
      noise.buffer = this.createNoiseBuffer(ctx, 'brown');
      noise.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.11;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 65;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      const g = ctx.createGain();
      g.gain.value = 0.52;
      noise.connect(filter);
      filter.connect(g);
      g.connect(out);
      noise.start();
      lfo.start();
      created.push(noise, filter, lfo, lfoGain, g);
    } else if (id === 'cabin') {
      const freqs = [110, 164.81, 220, 261.63];
      freqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        const g = ctx.createGain();
        g.gain.value = i === 0 ? 0.11 : 0.04;
        osc.connect(filter);
        filter.connect(g);
        g.connect(out);
        osc.start();
        created.push(osc, filter, g);
      });
      const bed = ctx.createBufferSource();
      bed.buffer = this.createNoiseBuffer(ctx, 'brown');
      bed.loop = true;
      const bg = ctx.createGain();
      bg.gain.value = 0.08;
      bed.connect(bg);
      bg.connect(out);
      bed.start();
      created.push(bed, bg);
    } else if (id === 'focus') {
      const freqs = [146.83, 220, 293.66];
      freqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = f;
        const g = ctx.createGain();
        g.gain.value = i === 0 ? 0.11 : 0.055;
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.08 + i * 0.03;
        const lg = ctx.createGain();
        lg.gain.value = 0.025;
        lfo.connect(lg);
        lg.connect(g.gain);
        osc.connect(g);
        g.connect(out);
        osc.start();
        lfo.start();
        created.push(osc, g, lfo, lg);
      });
    } else if (id === 'breeze') {
      const noise = ctx.createBufferSource();
      noise.buffer = this.createNoiseBuffer(ctx, 'pink');
      noise.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 480;
      filter.Q.value = 1.4;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.09;
      const lg = ctx.createGain();
      lg.gain.value = 210;
      lfo.connect(lg);
      lg.connect(filter.frequency);
      const g = ctx.createGain();
      g.gain.value = 0.42;
      noise.connect(filter);
      filter.connect(g);
      g.connect(out);
      noise.start();
      lfo.start();
      created.push(noise, filter, lfo, lg, g);
    }

    this.activeNodes = created;
    this.currentType = 'soundscape';
  }

  public async playStream(url: string, volume: number): Promise<void> {
    this.stopAll();
    const audio = this.ensureHtmlAudio();
    audio.volume = Math.max(0, Math.min(1, volume));
    const isHls = /\.m3u8(\?|$)/i.test(url);

    if (isHls && Hls.isSupported()) {
      await new Promise<void>((resolve, reject) => {
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
        });
        this.hls = hls;
        let settled = false;

        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          audio
            .play()
            .then(() => {
              this.currentType = 'stream';
              if (!settled) {
                settled = true;
                resolve();
              }
            })
            .catch((err) => {
              if (!settled) {
                settled = true;
                reject(err);
              }
            });
        });

        hls.on(Hls.Events.ERROR, (_, data) => {
          if (data.fatal && !settled) {
            settled = true;
            reject(new Error('Yayın yüklenemedi'));
          }
        });

        hls.loadSource(url);
        hls.attachMedia(audio);
      });
      return;
    }

    audio.src = url;
    await audio.play();
    this.currentType = 'stream';
  }

  public getFrequencyData(): Uint8Array<ArrayBuffer> {
    if (this.analyser && this.currentType === 'soundscape') {
      this.analyser.getByteFrequencyData(this.freqData);
      return this.freqData;
    }
    this.freqData.fill(0);
    return this.freqData;
  }
}

export const audioEngine = new TeteAudioEngine();
