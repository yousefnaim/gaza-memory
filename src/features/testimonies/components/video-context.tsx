"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";

type VideoBridge = {
  /** Current playback position in seconds. */
  time: number;
  /** The player is a real video (has a file) and can be driven. */
  live: boolean;
  setTime: (seconds: number) => void;
  /** Called by the player to say how it can be driven. */
  register: (seek: ((seconds: number) => void) | null) => void;
  /** Jump to a moment; does nothing without a video file. */
  seek: (seconds: number) => void;
};

const VideoBridgeContext = createContext<VideoBridge | null>(null);

/** Links the player to the transcript so clicking a timecode jumps the video. */
export function VideoProvider({ children }: { children: ReactNode }) {
  const [time, setTime] = useState(0);
  const [live, setLive] = useState(false);
  const seekRef = useRef<((seconds: number) => void) | null>(null);

  const register = useCallback((seek: ((seconds: number) => void) | null) => {
    seekRef.current = seek;
    setLive(!!seek);
  }, []);
  const seek = useCallback((seconds: number) => seekRef.current?.(seconds), []);

  const value = useMemo(() => ({ time, live, setTime, register, seek }), [time, live, register, seek]);
  return <VideoBridgeContext value={value}>{children}</VideoBridgeContext>;
}

export function useVideoBridge() {
  const value = useContext(VideoBridgeContext);
  if (!value) throw new Error("useVideoBridge must be used inside <VideoProvider>");
  return value;
}
