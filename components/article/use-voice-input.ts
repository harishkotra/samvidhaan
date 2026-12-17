"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Voz } from "@desert-ant-labs/voz";

export type VoiceState =
  | "idle"
  | "loading"
  | "recording"
  | "transcribing"
  | "error";

const MAX_SECONDS = 60;

// One model instance per page session: Voz holds about 1.2 GB in memory.
let vozPromise: Promise<Voz> | null = null;

function getVoz(onProgress?: (fraction: number) => void): Promise<Voz> {
  if (!vozPromise) {
    vozPromise = import("@desert-ant-labs/voz")
      .then(({ Voz: VozClass }) =>
        VozClass.load({ onProgress, assetsUrl: "/ant-web/" }),
      )
      .catch((error) => {
        vozPromise = null;
        throw error;
      });
  }
  return vozPromise;
}

export function useVoiceInput(onTranscript: (text: string) => void) {
  const [state, setState] = useState<VoiceState>("idle");
  const [seconds, setSeconds] = useState(0);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [supported, setSupported] = useState(false);
  const [modelReady, setModelReady] = useState(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const tickRef = useRef<number | null>(null);
  const maxRef = useRef<number | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;

  useEffect(() => {
    setSupported(
      typeof window !== "undefined" &&
        window.isSecureContext &&
        Boolean(navigator.mediaDevices?.getUserMedia) &&
        typeof window.MediaRecorder !== "undefined",
    );
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
      if (maxRef.current) window.clearTimeout(maxRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const stop = useCallback(() => {
    if (tickRef.current) window.clearInterval(tickRef.current);
    if (maxRef.current) window.clearTimeout(maxRef.current);
    tickRef.current = null;
    maxRef.current = null;
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    }
  }, []);

  const finish = useCallback(async () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    const chunks = chunksRef.current;
    const type = recorderRef.current?.mimeType || "audio/webm";
    recorderRef.current = null;
    setSeconds(0);

    if (!chunks.length) {
      setState("idle");
      return;
    }

    setState("transcribing");
    setProgress(0);
    try {
      const voz = await getVoz();
      const result = await voz.transcribe(new Blob(chunks, { type }), {
        onProgress: setProgress,
      });
      const text = result.text.trim();
      if (text) onTranscriptRef.current(text);
      setState("idle");
      setProgress(0);
    } catch (cause) {
      setState("error");
      setError(
        cause instanceof Error
          ? cause.message
          : "The voice model could not transcribe that.",
      );
    }
  }, []);

  const start = useCallback(async () => {
    if (state === "loading" || state === "transcribing") return;
    setError(null);
    setProgress(0);
    setState("loading");

    try {
      await getVoz(setProgress);
      setModelReady(true);

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Microphone access is not available in this browser.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        void finish();
      };
      recorder.start();

      setSeconds(0);
      setState("recording");
      tickRef.current = window.setInterval(
        () => setSeconds((value) => value + 1),
        1000,
      );
      maxRef.current = window.setTimeout(stop, MAX_SECONDS * 1000);
    } catch (cause) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setState("error");
      const name = cause instanceof DOMException ? cause.name : "";
      setError(
        name === "NotAllowedError"
          ? "Microphone permission was denied. You can still type your question."
          : cause instanceof Error
            ? cause.message
            : "Voice input could not start.",
      );
    }
  }, [finish, state, stop]);

  const toggle = useCallback(() => {
    if (state === "recording") stop();
    else if (state === "idle" || state === "error") void start();
  }, [start, state, stop]);

  const cancel = useCallback(() => {
    if (tickRef.current) window.clearInterval(tickRef.current);
    if (maxRef.current) window.clearTimeout(maxRef.current);
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.onstop = null;
      recorder.stop();
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    recorderRef.current = null;
    chunksRef.current = [];
    setSeconds(0);
    setProgress(0);
    setState("idle");
  }, []);

  return {
    state,
    seconds,
    progress,
    error,
    supported,
    modelReady,
    toggle,
    cancel,
  };
}
