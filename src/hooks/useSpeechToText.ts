import { useState, useEffect, useRef, useCallback } from 'react';

export interface UseSpeechToTextOptions {
  language?: string;
  onTranscript?: (transcript: string, isFinal: boolean) => void;
  onError?: (errorMessage: string) => void;
}

/**
 * Deduplicate repeated words, phrases, and lines from speech recognition output
 */
export function deduplicateSpokenText(text: string): string {
  if (!text) return '';

  // 1. Normalize spaces
  let cleaned = text.replace(/\s+/g, ' ').trim();

  // 2. Remove consecutive duplicate single words (e.g. "create create" -> "create")
  // Unicode-aware word boundary matching so it works in English, Hebrew, French, Chinese, Russian, etc.
  cleaned = cleaned.replace(/([\p{L}\p{N}_]+)(?:\s+\1)+(?=\s|$)/giu, '$1');

  // 3. Remove consecutive duplicate multi-word phrases
  // (e.g. "task name should be buying Electric task name should be buying Electric")
  const words = cleaned.split(' ').filter(Boolean);
  if (words.length <= 1) return cleaned;

  const resultWords: string[] = [];
  for (let i = 0; i < words.length; i++) {
    let duplicateLen = 0;
    // Test phrase length from max possible down to 2 words
    const maxLen = Math.min(15, Math.floor((words.length - i) / 2));
    for (let len = maxLen; len >= 2; len--) {
      let isMatch = true;
      for (let k = 0; k < len; k++) {
        if (words[i + k].toLowerCase() !== words[i + len + k].toLowerCase()) {
          isMatch = false;
          break;
        }
      }
      if (isMatch) {
        duplicateLen = len;
        break;
      }
    }

    if (duplicateLen > 0) {
      // Push first phrase once
      for (let k = 0; k < duplicateLen; k++) {
        resultWords.push(words[i + k]);
      }
      // Skip the repeated duplicate phrase
      i += (2 * duplicateLen) - 1;
    } else {
      resultWords.push(words[i]);
    }
  }

  // 4. Final single word duplicate pass on reconstructed result
  const finalStr = resultWords.join(' ').trim();
  return finalStr.replace(/([\p{L}\p{N}_]+)(?:\s+\1)+(?=\s|$)/giu, '$1');
}

export function useSpeechToText(options: UseSpeechToTextOptions = {}) {
  const { language = 'en', onTranscript, onError } = options;
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const recognitionRef = useRef<any>(null);
  const isListeningRef = useRef(false);
  const accumulatedFinalTextRef = useRef('');

  // Map app language code to BCP-47 speech recognition tag
  const getLanguageTag = useCallback((lang: string) => {
    switch (lang) {
      case 'he':
        return 'he-IL';
      case 'ru':
        return 'ru-RU';
      case 'fr':
        return 'fr-FR';
      case 'zh':
        return 'zh-CN';
      case 'es':
        return 'es-ES';
      case 'de':
        return 'de-DE';
      case 'ar':
        return 'ar-IL';
      default:
        return 'en-US';
    }
  }, []);

  useEffect(() => {
    const SpeechRecognition = typeof window !== 'undefined'
      ? ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)
      : null;

    setIsSupported(Boolean(SpeechRecognition));
  }, []);

  const stopListening = useCallback(() => {
    isListeningRef.current = false;
    setIsListening(false);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Ignore errors when stopping already stopped recognition
      }
    }
  }, []);

  const startListening = useCallback(async () => {
    accumulatedFinalTextRef.current = '';

    const SpeechRecognition = typeof window !== 'undefined'
      ? ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)
      : null;

    if (!SpeechRecognition) {
      const msg = language === 'he'
        ? 'זיהוי קולי אינו נתמך בדפדפן זה. אנא השתמש ב-Chrome, Edge או Safari.'
        : 'Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.';
      onError?.(msg);
      return;
    }

    // Explicitly prompt/verify microphone permissions if mediaDevices is available
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Close audio track immediately after confirming permission so SpeechRecognition gets full access
        stream.getTracks().forEach(track => track.stop());
        setPermissionDenied(false);
      } catch (err: any) {
        console.warn('Microphone permission request failed:', err);
        setPermissionDenied(true);
        const msg = language === 'he'
          ? 'הרשאת המיקרופון נדחתה. אנא אשר גישה למיקרופון בהגדרות הדפדפן כדי לדבר עם העוזר.'
          : 'Microphone permission was denied. Please allow microphone access in your browser settings to talk to the assistant.';
        onError?.(msg);
        return;
      }
    }

    try {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }

      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = getLanguageTag(language);
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        isListeningRef.current = true;
        setIsListening(true);
        setPermissionDenied(false);
      };

      recognition.onresult = (event: any) => {
        let sessionFinal = '';
        let sessionInterim = '';

        for (let i = 0; i < event.results.length; ++i) {
          const item = event.results[i];
          const transcript = item[0]?.transcript || '';
          if (item.isFinal) {
            sessionFinal += transcript + ' ';
          } else {
            sessionInterim += transcript + ' ';
          }
        }

        const rawCombined = `${accumulatedFinalTextRef.current} ${sessionFinal} ${sessionInterim}`.trim();
        const cleaned = deduplicateSpokenText(rawCombined);
        const isFinal = Boolean(sessionFinal.trim() && !sessionInterim.trim());

        if (cleaned) {
          onTranscript?.(cleaned, isFinal);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('SpeechRecognition error:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setPermissionDenied(true);
          const msg = language === 'he'
            ? 'גישה למיקרופון נחסמה. אנא אפשר הרשאת מיקרופון בדפדפן כדי להשתמש בדיבור לטקסט.'
            : 'Microphone access was blocked. Please enable microphone permissions in your browser to use voice-to-text.';
          onError?.(msg);
          stopListening();
        } else if (event.error === 'no-speech') {
          // Keep listening or ignore transient silence
        } else {
          stopListening();
        }
      };

      recognition.onend = () => {
        if (isListeningRef.current) {
          // If ended unexpectedly while still supposed to be listening, attempt soft restart
          try {
            recognition.start();
          } catch (e) {
            setIsListening(false);
            isListeningRef.current = false;
          }
        } else {
          setIsListening(false);
        }
      };

      recognition.start();
    } catch (err: any) {
      console.error('Failed to start speech recognition:', err);
      setIsListening(false);
      isListeningRef.current = false;
      const msg = language === 'he'
        ? 'לא ניתן להפעיל זיהוי קולי כעת.'
        : 'Could not activate voice recognition at this time.';
      onError?.(msg);
    }
  }, [language, getLanguageTag, onTranscript, onError, stopListening]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      isListeningRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }
    };
  }, []);

  return {
    isListening,
    isSupported,
    permissionDenied,
    startListening,
    stopListening,
    toggleListening
  };
}
