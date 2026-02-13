"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Equalizer from "./Equalizer";

// Lo-Fi 트랙 목록 (무료 음악 또는 placeholder)
const originalTracks = [
  {
    id: 1,
    title: "Rainy Day Vibes",
    artist: "Lo-Fi Dreams",
    duration: "3:24",
    // 무료 Lo-Fi 음악 (Pixabay License)
    src: "https://cdn.pixabay.com/audio/2024/11/04/audio_aa529df5c4.mp3",
  },
  {
    id: 2,
    title: "Midnight Coffee",
    artist: "Chill Beats",
    duration: "2:58",
    src: "https://cdn.pixabay.com/audio/2024/08/02/audio_8944f39a04.mp3",
  },
  {
    id: 3,
    title: "Study Session",
    artist: "Ambient Waves",
    duration: "4:12",
    src: "https://cdn.pixabay.com/audio/2024/09/26/audio_697a0a2eca.mp3",
  },
  {
    id: 4,
    title: "Late Night Coding",
    artist: "Pixel Sounds",
    duration: "3:45",
    src: "https://cdn.pixabay.com/audio/2023/07/06/audio_a4271ee0f8.mp3",
  },
  {
    id: 5,
    title: "Morning Fog",
    artist: "Serene Beats",
    duration: "3:02",
    src: "https://cdn.pixabay.com/audio/2024/04/30/audio_1fbc857ae4.mp3",
  },
];

// Fisher-Yates 셔플 알고리즘
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function MusicPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState("0:00");
  const [duration, setDuration] = useState("0:00");
  const audioRef = useRef<HTMLAudioElement>(null);
  
  // 초기에는 원본 순서, 클라이언트에서만 셔플
  const [tracks, setTracks] = useState(originalTracks);
  const [isShuffled, setIsShuffled] = useState(false);

  // 클라이언트에서만 셔플 (hydration 에러 방지)
  useEffect(() => {
    if (!isShuffled) {
      setTracks(shuffleArray(originalTracks));
      setIsShuffled(true);
    }
  }, [isShuffled]);

  const currentTrack = tracks[currentTrackIndex];

  // 오디오 이벤트 핸들러
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      const percent = (audio.currentTime / audio.duration) * 100;
      setProgress(isNaN(percent) ? 0 : percent);
      
      const mins = Math.floor(audio.currentTime / 60);
      const secs = Math.floor(audio.currentTime % 60);
      setCurrentTime(`${mins}:${secs.toString().padStart(2, "0")}`);
    };

    const handleLoadedMetadata = () => {
      const mins = Math.floor(audio.duration / 60);
      const secs = Math.floor(audio.duration % 60);
      setDuration(`${mins}:${secs.toString().padStart(2, "0")}`);
    };

    const handleEnded = () => {
      nextTrack();
    };

    audio.addEventListener("timeupdate", updateProgress);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", updateProgress);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [currentTrackIndex]);

  // 볼륨 변경
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // 재생/일시정지
  const togglePlay = useCallback(async () => {
    if (!audioRef.current) return;

    try {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        await audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    } catch (error) {
      console.log("Playback error:", error);
    }
  }, [isPlaying]);

  // 다음 곡
  const nextTrack = useCallback(() => {
    setCurrentTrackIndex((prev) => (prev + 1) % tracks.length);
    setProgress(0);
    setCurrentTime("0:00");
    if (isPlaying && audioRef.current) {
      setTimeout(() => audioRef.current?.play(), 100);
    }
  }, [isPlaying]);

  // 이전 곡
  const prevTrack = useCallback(() => {
    setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
    setProgress(0);
    setCurrentTime("0:00");
    if (isPlaying && audioRef.current) {
      setTimeout(() => audioRef.current?.play(), 100);
    }
  }, [isPlaying]);

  // 셔플
  const shuffleTrack = useCallback(() => {
    let newIndex;
    do {
      newIndex = Math.floor(Math.random() * tracks.length);
    } while (newIndex === currentTrackIndex && tracks.length > 1);
    setCurrentTrackIndex(newIndex);
    setProgress(0);
    setCurrentTime("0:00");
    if (isPlaying && audioRef.current) {
      setTimeout(() => audioRef.current?.play(), 100);
    }
  }, [currentTrackIndex, isPlaying]);

  // 프로그레스 바 클릭
  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    audioRef.current.currentTime = percent * audioRef.current.duration;
  };

  return (
    <div className="glass-card p-8 w-full max-w-md">
      {/* 오디오 요소 */}
      <audio ref={audioRef} src={currentTrack.src} preload="metadata" />

      {/* 비닐 레코드 & 앨범 아트 */}
      <div className="relative w-48 h-48 mx-auto mb-6">
        <div
          className={`w-full h-full rounded-full bg-gradient-to-br from-zinc-800 to-zinc-900 
            flex items-center justify-center shadow-2xl ${isPlaying ? "vinyl-spin" : "vinyl-spin paused"}`}
        >
          {/* 레코드 그루브 */}
          <div className="absolute inset-4 rounded-full border border-zinc-700/50" />
          <div className="absolute inset-8 rounded-full border border-zinc-700/50" />
          <div className="absolute inset-12 rounded-full border border-zinc-700/50" />
          
          {/* 센터 라벨 */}
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center">
            <span className="text-2xl">🎵</span>
          </div>
        </div>
        
        {/* 글로우 효과 */}
        {isPlaying && (
          <div className="absolute inset-0 rounded-full bg-purple-500/20 blur-xl -z-10" />
        )}
      </div>

      {/* 트랙 정보 */}
      <div className="track-info text-center mb-6" key={currentTrack.id}>
        <h2 className="text-xl font-bold mb-1 glow-text">{currentTrack.title}</h2>
        <p className="text-sm opacity-60">{currentTrack.artist}</p>
      </div>

      {/* 이퀄라이저 */}
      <Equalizer isPlaying={isPlaying} />

      {/* 프로그레스 바 */}
      <div className="mb-4">
        <div className="progress-bar" onClick={handleProgressClick}>
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="flex justify-between text-xs opacity-60 mt-1">
          <span>{currentTime}</span>
          <span>{duration}</span>
        </div>
      </div>

      {/* 컨트롤 버튼 */}
      <div className="flex items-center justify-center gap-4 mb-6">
        {/* 셔플 */}
        <button onClick={shuffleTrack} className="player-btn w-10 h-10" title="셔플">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>

        {/* 이전 곡 */}
        <button onClick={prevTrack} className="player-btn w-12 h-12" title="이전 곡">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
          </svg>
        </button>

        {/* 재생/일시정지 */}
        <button onClick={togglePlay} className="player-btn play-btn w-16 h-16 glow" title={isPlaying ? "일시정지" : "재생"}>
          {isPlaying ? (
            <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 4h4v16H6zM14 4h4v16h-4z" />
            </svg>
          ) : (
            <svg className="w-7 h-7 ml-1" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>

        {/* 다음 곡 */}
        <button onClick={nextTrack} className="player-btn w-12 h-12" title="다음 곡">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
          </svg>
        </button>

        {/* 반복 (placeholder) */}
        <button className="player-btn w-10 h-10 opacity-50" title="반복">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      {/* 볼륨 컨트롤 */}
      <div className="flex items-center gap-3">
        <svg className="w-5 h-5 opacity-60" fill="currentColor" viewBox="0 0 24 24">
          <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
        </svg>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="flex-1"
        />
        <span className="text-xs opacity-60 w-8">{Math.round(volume * 100)}%</span>
      </div>

      {/* 트랙 리스트 */}
      <div className="mt-6 pt-6 border-t border-white/10">
        <h3 className="text-sm font-semibold mb-3 opacity-60">플레이리스트</h3>
        <div className="space-y-2 max-h-40 overflow-y-auto">
          {tracks.map((track, index) => (
            <button
              key={track.id}
              onClick={() => {
                setCurrentTrackIndex(index);
                setProgress(0);
                if (isPlaying && audioRef.current) {
                  setTimeout(() => audioRef.current?.play(), 100);
                }
              }}
              className={`w-full text-left p-2 rounded-lg transition-all flex justify-between items-center
                ${index === currentTrackIndex 
                  ? "bg-purple-500/20 border border-purple-500/30" 
                  : "hover:bg-white/5"}`}
            >
              <div>
                <p className={`text-sm ${index === currentTrackIndex ? "text-purple-300" : ""}`}>
                  {track.title}
                </p>
                <p className="text-xs opacity-50">{track.artist}</p>
              </div>
              <span className="text-xs opacity-40">{track.duration}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
