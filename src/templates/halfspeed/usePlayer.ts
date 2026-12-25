import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Engine } from "./engine";
import { TRACKS, albumTracks, cover, type Album, type Track } from "./library";

const LIKES = "halfspeed-likes";
const readLikes = () => {
  try {
    return JSON.parse(localStorage.getItem(LIKES) ?? "[]") as string[];
  } catch {
    return [];
  }
};

export type Player = ReturnType<typeof usePlayer>;

/** The queue and the transport. The clock is read from `engine.time`, never stored, so nothing re-renders for it. */
export function usePlayer() {
  const engine = useRef<Engine>(null);
  engine.current ??= new Engine();
  const [track, setTrack] = useState<Track>(TRACKS[0]);
  const [playing, setPlaying] = useState(false);
  const [queue, setQueue] = useState<Track[]>(() => TRACKS.slice(1, 9));
  const [past, setPast] = useState<Track[]>([]);
  const [volume, setVolume] = useState(0.8);
  const [likes, setLikes] = useState<string[]>(readLikes);

  const start = useCallback((next: Track, play = true) => {
    engine.current!.load(next);
    setTrack(next);
    setPlaying(play);
    if (play) engine.current!.play();
  }, []);

  /** Plays a song and lines up whatever follows it in the list it was picked from. */
  const pick = useCallback((next: Track, from: Track[] = albumTracks(next.album)) => {
    setPast((all) => [...all.slice(-40), track]);
    const at = from.findIndex((item) => item.id === next.id);
    setQueue(from.slice(at + 1, at + 25));
    start(next);
  }, [start, track]);

  const toggle = useCallback(() => {
    if (engine.current!.playing) {
      engine.current!.pause();
      setPlaying(false);
    } else {
      if (engine.current!.time === 0) engine.current!.load(track);
      engine.current!.play();
      setPlaying(true);
    }
  }, [track]);

  const skip = useCallback(() => {
    // an empty queue carries on through the library
    const next = queue[0] ?? TRACKS[(TRACKS.indexOf(track) + 1) % TRACKS.length];
    setPast((all) => [...all.slice(-40), track]);
    setQueue((all) => all.slice(1));
    start(next);
  }, [queue, start, track]);

  const back = useCallback(() => {
    if (engine.current!.time > 4 || past.length === 0) {
      engine.current!.seek(0);
      return;
    }
    setQueue((all) => [track, ...all.filter((item) => item.id !== track.id)]);
    setPast((all) => all.slice(0, -1));
    start(past[past.length - 1]);
  }, [past, start, track]);

  const seek = useCallback((seconds: number) => {
    if (engine.current!.time === 0 && !engine.current!.playing) engine.current!.load(track);
    engine.current!.seek(Math.max(0, Math.min(track.seconds - 0.5, seconds)));
  }, [track]);

  const like = useCallback((id: string) => {
    setLikes((all) => {
      const next = all.includes(id) ? all.filter((item) => item !== id) : [...all, id];
      try {
        localStorage.setItem(LIKES, JSON.stringify(next));
      } catch {
        // private windows can refuse storage; the heart still works until the page closes
      }
      return next;
    });
  }, []);

  useEffect(() => {
    engine.current!.onEnd = skip;
  }, [skip]);
  useEffect(() => {
    engine.current!.setVolume(volume);
  }, [volume]);
  useEffect(() => {
    const player = engine.current!;
    return () => player.close();
  }, []);

  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: track.title, artist: track.album.artist, album: track.album.title, artwork: [{ src: cover(track.album) }] });
    const controls = { play: toggle, pause: toggle, nexttrack: skip, previoustrack: back } as const;
    for (const [name, run] of Object.entries(controls)) navigator.mediaSession.setActionHandler(name as MediaSessionAction, run);
    return () => {
      for (const name of Object.keys(controls)) navigator.mediaSession.setActionHandler(name as MediaSessionAction, null);
      navigator.mediaSession.metadata = null;
    };
  }, [back, skip, toggle, track]);

  return useMemo(
    () => ({
      engine: engine.current!, track, playing, queue, volume, likes,
      setVolume, setQueue, pick, toggle, skip, back, seek, like,
      playAlbum: (album: Album) => pick(albumTracks(album)[0]),
      playNext: (next: Track) => setQueue((all) => [next, ...all.filter((item) => item.id !== next.id)]),
    }),
    [back, like, likes, pick, playing, queue, seek, skip, toggle, track, volume],
  );
}
