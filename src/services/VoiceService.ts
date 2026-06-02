import AsyncStorage from '@react-native-async-storage/async-storage';

let Tts: any = null;
try {
  Tts = require('react-native-tts').default;
  if (Tts) {
    Tts.getInitStatus().then(() => {
      Tts.setDefaultLanguage('en-US');
    }).catch((err: any) => console.log('TTS init error:', err));
  }
} catch (e) {
  console.log('react-native-tts not available, running in virtual simulation mode.');
  Tts = null;
}

export interface VoiceConfig {
  voiceId: string;
  rate: number;
  pitch: number;
  accent: string;
}

class VoiceServiceManager {
  private config: VoiceConfig = {
    voiceId: '',
    rate: 0.9,
    pitch: 1.0,
    accent: 'US',
  };

  constructor() {
    this.loadSettings();
  }

  private async loadSettings() {
    try {
      const stored = await AsyncStorage.getItem('vdb_voice_config');
      if (stored) {
        this.config = JSON.parse(stored);
      } else {
        // Optimistically auto-scan system for highest quality local neural voice pack
        if (Tts) {
          try {
            const voices = await Tts.voices();
            const englishLocalVoices = voices.filter((v: any) => 
              v.language.startsWith('en') && 
              v.id.includes('-local')
            );
            
            // Prioritize standard high-fidelity offline neural voice IDs (e.g. en-us-x-sfg, en-us-x-iol, en-gb-x-rjs)
            const preferredVoice = englishLocalVoices.find((v: any) => 
              v.id.includes('x-sfg') || 
              v.id.includes('x-iol') || 
              v.id.includes('x-rjs')
            ) || englishLocalVoices[0];

            if (preferredVoice) {
              this.config.voiceId = preferredVoice.id;
            }
          } catch (err) {
            console.log('Error scanning system human-like voices:', err);
          }
        }
      }
      await this.applyConfig();
    } catch (e) {
      console.warn('Failed to load voice configurations:', e);
    }
  }

  private async applyConfig() {
    if (!Tts) return;
    try {
      if (this.config.rate) Tts.setDefaultRate(this.config.rate);
      if (this.config.pitch) Tts.setDefaultPitch(this.config.pitch);
      if (this.config.voiceId) {
        const realVoices = await Tts.voices();
        if (realVoices.some((v: any) => v.id === this.config.voiceId)) {
          await Tts.setDefaultVoice(this.config.voiceId);
        }
      }
    } catch (e) {
      console.warn('Failed to apply native TTS configurations:', e);
    }
  }

  public async getVoices(): Promise<any[]> {
    const mockVoices = [
      { id: 'en-us-x-sfg-local', name: 'US Female 1', language: 'en-US', gender: 'female' },
      { id: 'en-us-x-iol-local', name: 'US Male 1', language: 'en-US', gender: 'male' },
      { id: 'en-gb-x-rjs-local', name: 'UK Female 1', language: 'en-GB', gender: 'female' },
      { id: 'en-gb-x-fis-local', name: 'UK Male 1', language: 'en-GB', gender: 'male' },
      { id: 'en-au-x-aud-local', name: 'AU Female 1', language: 'en-AU', gender: 'female' },
      { id: 'en-au-x-aub-local', name: 'AU Male 1', language: 'en-AU', gender: 'male' },
      { id: 'en-in-x-ind-local', name: 'IN Female 1', language: 'en-IN', gender: 'female' },
      { id: 'en-ca-x-cab-local', name: 'CA Male 1', language: 'en-CA', gender: 'male' },
    ];
    if (!Tts) {
      return mockVoices;
    }
    try {
      const voices = await Tts.voices();
      const englishSystem = voices.filter((v: any) => v.language.startsWith('en'));
      
      if (englishSystem.length < 8) {
        const result = [...englishSystem];
        for (const mv of mockVoices) {
          if (!result.some(v => v.name === mv.name || v.id === mv.id) && result.length < 8) {
            result.push(mv);
          }
        }
        return result;
      }
      return englishSystem;
    } catch (e) {
      return mockVoices;
    }
  }

  public getSpeakerVoice(speaker: string, allVoices: any[]): string {
    const englishVoices = allVoices.filter((v: any) => v.language.startsWith('en'));
    if (englishVoices.length === 0) return this.config.voiceId;

    if (speaker === 'A') {
      // Prefer Male voices for Speaker A
      const maleVoice = englishVoices.find((v: any) => 
        v.gender === 'male' || 
        v.id.includes('male') || 
        v.id.includes('iol') || 
        v.id.includes('fis') ||
        v.id.includes('aub') ||
        v.id.includes('cab')
      );
      return maleVoice ? maleVoice.id : englishVoices[0].id;
    } else {
      // Prefer Female voices for Speaker B
      const femaleVoice = englishVoices.find((v: any) => 
        v.gender === 'female' || 
        v.id.includes('female') || 
        v.id.includes('sfg') || 
        v.id.includes('rjs') ||
        v.id.includes('aud') ||
        v.id.includes('ind')
      );
      if (femaleVoice) return femaleVoice.id;
      const otherVoice = englishVoices.find(v => v.id !== this.getSpeakerVoice('A', allVoices));
      return otherVoice ? otherVoice.id : englishVoices[0].id;
    }
  }

  public async setVoice(voiceId: string) {
    this.config.voiceId = voiceId;
    await AsyncStorage.setItem('vdb_voice_config', JSON.stringify(this.config));
    await this.applyConfig();
  }

  public async setRate(rate: number) {
    this.config.rate = rate;
    await AsyncStorage.setItem('vdb_voice_config', JSON.stringify(this.config));
    await this.applyConfig();
  }

  public async setPitch(pitch: number) {
    this.config.pitch = pitch;
    await AsyncStorage.setItem('vdb_voice_config', JSON.stringify(this.config));
    await this.applyConfig();
  }

  public async setAccent(accent: string) {
    this.config.accent = accent;
    await AsyncStorage.setItem('vdb_voice_config', JSON.stringify(this.config));
    await this.applyConfig();
  }

  public getConfig(): VoiceConfig {
    return this.config;
  }

  public async speak(text: string, voiceId?: string): Promise<void> {
    if (!text || typeof text !== 'string') return Promise.resolve();

    // SECURITY SANITIZATION & RESOURCE EXHAUSTION PROTECTION:
    // Limit string length to maximum 1000 characters to prevent buffer overflow/DOS rejections on native engines
    let speechText = text.trim();
    if (speechText.length > 1000) {
      console.log('VoiceService safety boundary: Input string exceeds 1000 characters. Truncating to prevent native crash.');
      speechText = speechText.substring(0, 1000);
    }

    // Sanitize to lowercase for short single words / short terms to prevent acronym spelling bug
    if (speechText.length < 25 && !speechText.includes(' ')) {
      speechText = speechText.toLowerCase();
    }
    
    console.log(`[TTS Speak - Rate: ${this.config.rate}, Pitch: ${this.config.pitch}, Voice: ${voiceId || this.config.voiceId}]: "${speechText}"`);
    if (!Tts) return Promise.resolve();

    try {
      Tts.stop();
      let voiceToSet = voiceId || this.config.voiceId;
      if (voiceToSet) {
        try {
          const realVoices = await Tts.voices();
          const exists = realVoices.some((v: any) => v.id === voiceToSet);
          if (exists) {
            await Tts.setDefaultVoice(voiceToSet);
          } else {
            console.log(`Voice "${voiceToSet}" is simulated or not found on device. Falling back to system voice.`);
            const englishSystem = realVoices.filter((v: any) => v.language.startsWith('en'));
            if (englishSystem.length > 0) {
              const targetMock = [
                { id: 'en-us-x-sfg-local', gender: 'female' },
                { id: 'en-us-x-iol-local', gender: 'male' },
                { id: 'en-gb-x-rjs-local', gender: 'female' },
                { id: 'en-gb-x-fis-local', gender: 'male' },
                { id: 'en-au-x-aud-local', gender: 'female' },
                { id: 'en-au-x-aub-local', gender: 'male' },
                { id: 'en-in-x-ind-local', gender: 'female' },
                { id: 'en-ca-x-cab-local', gender: 'male' },
              ].find(m => m.id === voiceToSet);
              
              if (targetMock) {
                const matchedGender = englishSystem.find((v: any) => 
                  v.gender === targetMock.gender || 
                  (v.id && v.id.toLowerCase().includes(targetMock.gender))
                );
                if (matchedGender) {
                  await Tts.setDefaultVoice(matchedGender.id);
                } else {
                  await Tts.setDefaultVoice(englishSystem[0].id);
                }
              } else {
                await Tts.setDefaultVoice(englishSystem[0].id);
              }
            }
          }
        } catch (err) {
          console.warn('Failed to verify system voices before speaking:', err);
        }
      }
      Tts.speak(speechText);
    } catch (e) {
      console.warn('Native speak failed:', e);
    }
  }

  public stop() {
    if (Tts) {
      try {
        Tts.stop();
      } catch (e) {
        console.warn('Native stop failed:', e);
      }
    }
  }
}

export const VoiceService = new VoiceServiceManager();
