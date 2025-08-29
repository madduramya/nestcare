// src/hooks/useSpeech.ts
"use client";
import { useRef, useState, useCallback } from "react";

export function useSpeech(lang = "en-US") {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recRef = useRef<SpeechRecognition | null>(null);

  const ensure = () => {
    const SR =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) throw new Error("Web Speech API not supported in this browser");
    if (!recRef.current) {
      const rec: SpeechRecognition = new SR();
      rec.lang = lang;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (e: SpeechRecognitionEvent) => {
        const txt = e.results[0][0].transcript;
        setTranscript(txt);
        setListening(false);
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      recRef.current = rec;
    }
    return recRef.current;
  };

  const start = useCallback(() => {
    const rec = ensure();
    setTranscript("");
    setListening(true);
    rec.start();
  }, []);

  const stop = useCallback(() => {
    recRef.current?.stop();
    setListening(false);
  }, []);

  return { start, stop, listening, transcript, setTranscript };
}
