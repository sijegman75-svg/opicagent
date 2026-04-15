// Design Ref: §2.3 — TTS/STT Service Abstraction
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

// TTS: Read English sentence aloud
export async function speak(text: string, rate: number = 0.9): Promise<void> {
  return new Promise((resolve, reject) => {
    Speech.speak(text, {
      language: 'en-US',
      rate,
      onDone: () => resolve(),
      onError: (error) => reject(error),
    });
  });
}

export function stopSpeaking(): void {
  Speech.stop();
}

export async function isSpeakingTTS(): Promise<boolean> {
  return Speech.isSpeakingAsync();
}

// STT: Speech-to-Text using Web Speech API (available on web) or
// expo-speech-recognition (requires dev build with native module).
// Install: npx expo install expo-speech-recognition
// This abstraction gracefully degrades if the native module is unavailable.

export interface SttCallbacks {
  onResult: (text: string) => void;
  onError: (error: string) => void;
  onEnd: () => void;
}

interface SpeechRecognitionInstance {
  start: () => void;
  stop: () => void;
  destroy: () => void;
}

function createWebSpeechRecognition(callbacks: SttCallbacks): SpeechRecognitionInstance | null {
  // Web Speech API — available in Expo Web builds
  const SpeechRecognitionAPI =
    (typeof window !== 'undefined' && (window as any).SpeechRecognition) ||
    (typeof window !== 'undefined' && (window as any).webkitSpeechRecognition);

  if (!SpeechRecognitionAPI) return null;

  const recognition = new SpeechRecognitionAPI();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.continuous = false;

  recognition.onresult = (event: any) => {
    const transcript = event.results[0]?.[0]?.transcript ?? '';
    if (transcript) callbacks.onResult(transcript);
  };

  recognition.onerror = (event: any) => {
    callbacks.onError(event.error ?? 'STT_FAILED');
  };

  recognition.onend = () => {
    callbacks.onEnd();
  };

  return {
    start: () => recognition.start(),
    stop: () => recognition.stop(),
    destroy: () => recognition.abort(),
  };
}

function createExpoSpeechRecognition(callbacks: SttCallbacks): SpeechRecognitionInstance | null {
  // expo-speech-recognition — requires native dev build
  // Dynamically required so the app doesn't crash if module is absent
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } =
      require('expo-speech-recognition');

    if (!ExpoSpeechRecognitionModule) return null;

    ExpoSpeechRecognitionModule.requestPermissionsAsync().then(({ granted }: { granted: boolean }) => {
      if (!granted) {
        callbacks.onError('PERMISSION_DENIED');
      }
    });

    let started = false;

    return {
      start: () => {
        started = true;
        ExpoSpeechRecognitionModule.start({ lang: 'en-US', interimResults: false })
          .then(() => {
            // Attach result listener via event subscription
            const sub = ExpoSpeechRecognitionModule.addListener('result', (event: any) => {
              const transcript = event.results?.[0]?.transcript ?? '';
              if (transcript && !event.isFinal) return;
              if (transcript) {
                callbacks.onResult(transcript);
              }
              sub.remove();
            });
            const errSub = ExpoSpeechRecognitionModule.addListener('error', (event: any) => {
              callbacks.onError(event.error ?? 'STT_FAILED');
              errSub.remove();
            });
            const endSub = ExpoSpeechRecognitionModule.addListener('end', () => {
              callbacks.onEnd();
              endSub.remove();
            });
          })
          .catch((err: any) => {
            callbacks.onError(err?.message ?? 'STT_START_FAILED');
          });
      },
      stop: () => {
        if (started) ExpoSpeechRecognitionModule.stop();
      },
      destroy: () => {
        if (started) ExpoSpeechRecognitionModule.abort();
      },
    };
  } catch {
    return null;
  }
}

export function createSttSession(callbacks: SttCallbacks): SpeechRecognitionInstance {
  // Prefer expo-speech-recognition on native, Web Speech API on web
  if (Platform.OS !== 'web') {
    const nativeSession = createExpoSpeechRecognition(callbacks);
    if (nativeSession) return nativeSession;
  }

  const webSession = createWebSpeechRecognition(callbacks);
  if (webSession) return webSession;

  // No STT available — return no-op with informative error
  return {
    start: () => callbacks.onError('STT_NOT_AVAILABLE'),
    stop: () => {},
    destroy: () => {},
  };
}
