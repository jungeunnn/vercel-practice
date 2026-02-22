"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Equalizer from "./Equalizer";

// 비디오 타입
interface Video {
  id: string;
  title: string;
  artist: string;
}

// 폴백용 기본 영상 목록 (임베드 가능한 검증된 영상들)
const fallbackVideos: Video[] = [
  // Chillhop Music (공식, 임베드 허용)
  { id: "5yx6BWlEVcY", title: "Chillhop Yearmix 2020", artist: "Chillhop Music" },
  { id: "bebuiaSKtU4", title: "Chillhop Yearmix 2019", artist: "Chillhop Music" },
  { id: "9UMxZofMNbA", title: "Chillhop Yearmix 2018", artist: "Chillhop Music" },
  { id: "AQBh9soLSkI", title: "Chillhop Essentials Winter", artist: "Chillhop Music" },
  // Lofi Geek (임베드 허용)
  { id: "WTiYxLp3e1Y", title: "Cozy Coffee Shop", artist: "Lofi Geek" },
  { id: "bmVKaAV_7-A", title: "Rainy Night Coffee Shop", artist: "Lofi Geek" },
  { id: "3sLpk51ZSAU", title: "Chill Lofi Mix", artist: "Lofi Geek" },
  // The Soul of Wind (임베드 허용)
  { id: "1fueZCTYkpA", title: "Japanese Lofi", artist: "The Soul of Wind" },
  { id: "ceqgwo7U28Y", title: "Peaceful Piano", artist: "The Soul of Wind" },
  // Dreamhop Music (임베드 허용)
  { id: "tLKT8XHSRDY", title: "Dreamy Lofi Beats", artist: "Dreamhop Music" },
  { id: "2gliGzb2_1I", title: "Late Night Vibes", artist: "Dreamhop Music" },
  // Homework Radio (임베드 허용)
  { id: "SsYvLs2HPYA", title: "Homework Radio Mix", artist: "Homework Radio" },
  // College Music (임베드 허용)
  { id: "F1B9Fk_SgI0", title: "Coffee & Chill", artist: "College Music" },
  // Lofi Fruits (임베드 허용)
  { id: "gA2seq0qdMI", title: "Lofi Fruits Mix", artist: "Lofi Fruits" },
  { id: "VlmHy5pKYMM", title: "Morning Coffee Lofi", artist: "Lofi Fruits" },
  // Bonus tracks
  { id: "MCkTeBtvJGM", title: "Study Session Lofi", artist: "Chillhop Music" },
  { id: "R_7M6pjlzKg", title: "Warm Memories", artist: "Chillhop Music" },
  { id: "IUGzY-ihqWc", title: "Peaceful Afternoon", artist: "Lofi Geek" },
  { id: "XJvz9lxIJKU", title: "Sunset Lofi Vibes", artist: "The Soul of Wind" },
  { id: "oQbJyZsSaEo", title: "Rainy Day Lofi", artist: "Dreamhop Music" },
  { id: "aMV1xpV4_6M", title: "Night Owl Beats", artist: "College Music" },
  { id: "BrnDlRmW5hs", title: "Winter Chill Mix", artist: "Lofi Fruits" },
  { id: "eGoXyXiwOBg", title: "Calm Study Beats", artist: "Homework Radio" },
  { id: "WNeLUngb-Xg", title: "Spring Morning Lofi", artist: "Chillhop Music" },
  { id: "ijvF8K-NddE", title: "Cozy Reading Time", artist: "Lofi Geek" },
  { id: "gDHPVTqMQ2M", title: "Autumn Leaves Lofi", artist: "The Soul of Wind" },
  { id: "lCOF9LN_Zxs", title: "Midnight Jazz Lofi", artist: "Dreamhop Music" },
  { id: "rxfudl2hJ_E", title: "Summer Breeze Mix", artist: "College Music" },
  { id: "ER-PwB8cOsI", title: "Focus & Flow", artist: "Lofi Fruits" },
];

// Lo-Fi 플레이리스트 ID 목록 (공개된 인기 Lo-Fi 플레이리스트)
const LOFI_PLAYLISTS = [
  // Lofi Girl 공식
  "PLofht4PTcKYnaH8w5olJCI-wUVxuoMHqM", // Lofi Girl Playlists
  // Chillhop
  "PLt7bG0K25pXg2XoFk0zBh2sJZNjppLF27", // Chillhop Essentials
  // 인기 Lo-Fi 컴필레이션
  "PL6NdkXsPL07KN01gH2vucrHCEyyNmVEx4", // Lofi Hip Hop
  "PLOHoVaTp8R7dfrJW5pumS0iD_dhlXKv17", // Chill Beats
  "PL2rx9SJnYV0G-z5Iz7x-Lts3Fnx4CJnVZ", // Study Music
  "PLDLGxnP4y2mGKGEqwxWTRkd3HtrrVTMdU", // Lofi Sleep
  // Jazz / Cafe
  "PLJNqQNjLb8zqfmTOFfP7e4OhgPmr6Wffv", // Jazz Lofi
  "PLMIbmfP_9vb8BCxRoraJpoo4q1yMFg4CE", // Cafe Music BGM
  // Ambient / Chill
  "PLYMwEJycksoxBgFkLLhJ1BH2dyx-lOVg9", // Ambient Lofi
  "PL2cS8ks6LVzzrcUQpNvRMwpI7qsUfhBWy", // Chill Vibes
];

// YouTube IFrame API 타입
declare global {
  interface Window {
    YT: {
      Player: new (
        elementId: string,
        config: {
          videoId: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: (event: { target: YTPlayer }) => void;
            onStateChange?: (event: { data: number }) => void;
            onError?: (event: { data: number }) => void;
          };
        }
      ) => YTPlayer;
      PlayerState: {
        PLAYING: number;
        PAUSED: number;
        BUFFERING: number;
        ENDED: number;
      };
    };
    onYouTubeIframeAPIReady: () => void;
  }
}

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  setVolume: (volume: number) => void;
  getVolume: () => number;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  loadVideoById: (videoId: string) => void;
  destroy: () => void;
}

// Fisher-Yates 셔플
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// 에러 코드 메시지
const errorMessages: Record<number, string> = {
  2: "잘못된 영상 ID",
  5: "HTML5 플레이어 오류",
  100: "영상을 찾을 수 없음",
  101: "임베드 재생 불가",
  150: "임베드 재생 불가",
};

export default function MusicPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [volume, setVolume] = useState(70);
  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingPlaylist, setIsLoadingPlaylist] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [failedVideos, setFailedVideos] = useState<Set<string>>(new Set());
  const playerRef = useRef<YTPlayer | null>(null);
  
  // YouTube API에서 가져온 플레이리스트
  const [videos, setVideos] = useState<Video[]>([]);
  const [playlistSource, setPlaylistSource] = useState<string>("");

  // YouTube Data API에서 플레이리스트 영상 가져오기 (하루 1회 캐시)
  useEffect(() => {
    const CACHE_KEY = "lofi_playlist_cache";
    const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24시간
    const TARGET_COUNT = 30; // 목표 곡 수

    const fetchPlaylistVideos = async () => {
      const API_KEY = process.env.NEXT_PUBLIC_YOUTUBE_API_KEY;
      
      // 캐시 확인
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        try {
          const { videos: cachedVideos, timestamp, date } = JSON.parse(cached) as {
            videos: Video[];
            timestamp: number;
            date: string;
          };
          const today = new Date().toDateString();
          
          // 같은 날이면 캐시 사용 (셔플만 다시)
          if (date === today && Date.now() - timestamp < CACHE_DURATION && cachedVideos.length > 0) {
            const shuffled = shuffleArray(cachedVideos).slice(0, TARGET_COUNT);
            setVideos(shuffled);
            setPlaylistSource(`캐시 (${shuffled.length}곡)`);
            setIsLoadingPlaylist(false);
            console.log(`캐시에서 ${shuffled.length}곡 로드`);
            return;
          }
        } catch {
          localStorage.removeItem(CACHE_KEY);
        }
      }
      
      if (!API_KEY) {
        console.log("YouTube API 키 없음 - 기본 영상 사용");
        const shuffled = shuffleArray(fallbackVideos).slice(0, TARGET_COUNT);
        setVideos(shuffled);
        setPlaylistSource(`기본 (${shuffled.length}곡)`);
        setIsLoadingPlaylist(false);
        return;
      }

      // API에서 영상 수집
      const allCollectedVideos: Video[] = [];
      const videoIds = new Set<string>();
      
      // 랜덤 플레이리스트 1개만 시도 (API 절약)
      const randomPlaylist = LOFI_PLAYLISTS[Math.floor(Math.random() * LOFI_PLAYLISTS.length)];
      
      try {
        const response = await fetch(
          `https://www.googleapis.com/youtube/v3/playlistItems?` +
          `part=snippet&maxResults=50&playlistId=${randomPlaylist}&key=${API_KEY}`
        );

        if (response.ok) {
          const data = await response.json();
          
          if (data.items && data.items.length > 0) {
            const playlistVideos: Video[] = data.items
              .filter((item: { snippet: { resourceId: { videoId: string } } }) => {
                const videoId = item.snippet?.resourceId?.videoId;
                if (!videoId || videoIds.has(videoId)) return false;
                videoIds.add(videoId);
                return true;
              })
              .map((item: { snippet: { resourceId: { videoId: string }; title: string; videoOwnerChannelTitle?: string } }) => ({
                id: item.snippet.resourceId.videoId,
                title: item.snippet.title || "Unknown Title",
                artist: item.snippet.videoOwnerChannelTitle || "Unknown Artist",
              }));

            allCollectedVideos.push(...playlistVideos);
            console.log(`API에서 ${playlistVideos.length}개 영상 로드`);
          }
        }
      } catch (error) {
        console.log(`API 에러:`, error);
      }

      // 폴백 영상 추가 (부족할 경우)
      for (const video of fallbackVideos) {
        if (!videoIds.has(video.id)) {
          allCollectedVideos.push(video);
          videoIds.add(video.id);
        }
      }

      // 캐시 저장 (전체 목록)
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        videos: allCollectedVideos,
        timestamp: Date.now(),
        date: new Date().toDateString(),
      }));

      // 30곡만 셔플해서 표시
      const shuffled = shuffleArray(allCollectedVideos).slice(0, TARGET_COUNT);
      setVideos(shuffled);
      setPlaylistSource(`YouTube (${shuffled.length}곡)`);
      console.log(`총 ${allCollectedVideos.length}곡 캐시, ${shuffled.length}곡 표시`);
      
      setIsLoadingPlaylist(false);
    };

    fetchPlaylistVideos();
  }, []);

  // 재생 가능한 영상만 필터링
  const availableVideos = useMemo(() => 
    videos.filter(v => !failedVideos.has(v.id)), 
    [videos, failedVideos]
  );
  
  const currentVideo = useMemo(() => 
    availableVideos[currentVideoIndex] || videos[0] || { id: "", title: "Loading...", artist: "" },
    [availableVideos, currentVideoIndex, videos]
  );
  
  // refs로 최신 값 참조 (콜백에서 사용)
  const currentVideoRef = useRef(currentVideo);
  const availableVideosRef = useRef(availableVideos);
  const volumeRef = useRef(volume);
  
  useEffect(() => {
    currentVideoRef.current = currentVideo;
  }, [currentVideo]);
  
  useEffect(() => {
    availableVideosRef.current = availableVideos;
  }, [availableVideos]);
  
  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  // YouTube IFrame API 로드 (플레이리스트 로딩 후)
  useEffect(() => {
    // 플레이리스트가 로딩 중이거나 비어있으면 대기
    if (isLoadingPlaylist || videos.length === 0) return;
    
    let mounted = true;

    const initPlayer = () => {
      if (!mounted || playerRef.current) return;

      playerRef.current = new window.YT.Player("youtube-player", {
        videoId: currentVideoRef.current.id,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          rel: 0,
          showinfo: 0,
          playsinline: 1,
          enablejsapi: 1,
          origin: typeof window !== 'undefined' ? window.location.origin : '',
        },
        events: {
          onReady: (event) => {
            event.target.setVolume(volumeRef.current);
            setIsReady(true);
            setIsLoading(false);
            setErrorMessage(null);
          },
          onStateChange: (event) => {
            if (event.data === window.YT.PlayerState.PLAYING) {
              setIsPlaying(true);
              setIsLoading(false);
              setErrorMessage(null);
            } else if (event.data === window.YT.PlayerState.PAUSED) {
              setIsPlaying(false);
            } else if (event.data === window.YT.PlayerState.BUFFERING) {
              setIsLoading(true);
            } else if (event.data === window.YT.PlayerState.ENDED) {
              // 영상 끝나면 자동으로 다음 곡
              const len = availableVideosRef.current.length;
              setCurrentVideoIndex((prev) => (prev + 1) % len);
            }
          },
          onError: (event) => {
            setIsLoading(false);
            const errorCode = event.data;
            const message = errorMessages[errorCode] || "알 수 없는 오류";
            const video = currentVideoRef.current;
            
            // 실패한 영상 목록에 추가
            setFailedVideos(prev => new Set([...prev, video.id]));
            setErrorMessage(`"${video.title}" - ${message}`);
            
            console.log(`YouTube error (${errorCode}): ${message} - skipping`);
            
            // 2초 후 에러 메시지 숨기고 다음 곡으로
            setTimeout(() => {
              setErrorMessage(null);
              setCurrentVideoIndex(0);
            }, 2000);
          },
        },
      });
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      const firstScriptTag = document.getElementsByTagName("script")[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
      window.onYouTubeIframeAPIReady = initPlayer;
    }

    return () => {
      mounted = false;
      if (playerRef.current) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, [isLoadingPlaylist, videos.length]);

  // 비디오 변경 시 로드
  useEffect(() => {
    const player = playerRef.current;
    if (player && isReady && typeof player.loadVideoById === 'function') {
      try {
        setIsLoading(true);
        player.loadVideoById(currentVideo.id);
        if (isPlaying && typeof player.playVideo === 'function') {
          setTimeout(() => {
            try {
              player.playVideo();
            } catch (e) {
              console.log("Auto play failed:", e);
            }
          }, 500);
        }
      } catch (e) {
        console.log("Load video failed:", e);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentVideoIndex]);

  // 볼륨 변경
  useEffect(() => {
    if (playerRef.current && isReady && typeof playerRef.current.setVolume === 'function') {
      try {
        playerRef.current.setVolume(volume);
      } catch (e) {
        console.log("Volume change failed:", e);
      }
    }
  }, [volume, isReady]);

  // 재생/일시정지
  const togglePlay = useCallback(() => {
    const player = playerRef.current;
    if (!player || !isReady) return;
    
    try {
      if (isPlaying) {
        if (typeof player.pauseVideo === 'function') {
          player.pauseVideo();
        }
      } else {
        if (typeof player.playVideo === 'function') {
          player.playVideo();
        }
      }
    } catch (e) {
      console.log("Toggle play failed:", e);
    }
  }, [isPlaying, isReady]);

  // 다음 영상
  const nextVideo = useCallback(() => {
    setCurrentVideoIndex((prev) => (prev + 1) % availableVideos.length);
  }, [availableVideos.length]);

  // 이전 영상
  const prevVideo = useCallback(() => {
    setCurrentVideoIndex((prev) => (prev - 1 + availableVideos.length) % availableVideos.length);
  }, [availableVideos.length]);

  return (
    <div className="glass-card p-8 w-full max-w-md">
      {/* 숨겨진 YouTube 플레이어 */}
      <div className="absolute -left-[9999px] -top-[9999px] w-0 h-0 overflow-hidden">
        <div id="youtube-player" />
      </div>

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
            {isLoading ? (
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <span className="text-2xl">🎵</span>
            )}
          </div>
        </div>
        
        {/* 글로우 효과 */}
        {isPlaying && (
          <div className="absolute inset-0 rounded-full bg-purple-500/20 blur-xl -z-10" />
        )}
      </div>

      {/* 에러 메시지 */}
      {errorMessage && (
        <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-3 mb-4 animate-fadeIn">
          <div className="flex items-center gap-2">
            <span className="text-red-400 text-lg">⚠️</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-red-300 truncate">{errorMessage}</p>
              <p className="text-xs text-red-400/60 mt-0.5">다음 곡으로 넘어갑니다...</p>
            </div>
          </div>
        </div>
      )}

      {/* 트랙 정보 */}
      <div className="track-info text-center mb-6" key={currentVideo.id}>
        <h2 className="text-xl font-bold mb-1 glow-text">{currentVideo.title}</h2>
        <p className="text-sm opacity-60">{currentVideo.artist}</p>
        <p className="text-xs opacity-40 mt-1">
          {currentVideoIndex + 1} / {availableVideos.length}
          {failedVideos.size > 0 && (
            <span className="ml-2 text-red-400/60">
              ({failedVideos.size}곡 재생 불가)
            </span>
          )}
        </p>
      </div>

      {/* 이퀄라이저 */}
      <Equalizer isPlaying={isPlaying} />

      {/* 컨트롤 버튼 */}
      <div className="flex items-center justify-center gap-4 mb-6">
        {/* 셔플 */}
        <button 
          onClick={() => {
            const shuffled = shuffleArray(videos.filter((v: Video) => !failedVideos.has(v.id)));
            setVideos([...shuffled, ...videos.filter((v: Video) => failedVideos.has(v.id))]);
            setCurrentVideoIndex(0);
          }} 
          className="player-btn w-10 h-10" 
          title="셔플"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>

        {/* 이전 */}
        <button onClick={prevVideo} className="player-btn w-12 h-12" title="이전 곡">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
          </svg>
        </button>

        {/* 재생/일시정지 */}
        <button 
          onClick={togglePlay} 
          className="player-btn play-btn w-16 h-16 glow" 
          title={isPlaying ? "일시정지" : "재생"}
          disabled={!isReady}
        >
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

        {/* 다음 */}
        <button onClick={nextVideo} className="player-btn w-12 h-12" title="다음 곡">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
          </svg>
        </button>

        {/* 랜덤 곡 */}
        <button 
          onClick={() => {
            if (availableVideos.length <= 1) return;
            let newIndex;
            do {
              newIndex = Math.floor(Math.random() * availableVideos.length);
            } while (newIndex === currentVideoIndex);
            setCurrentVideoIndex(newIndex);
          }} 
          className="player-btn w-10 h-10" 
          title="랜덤 곡"
          disabled={availableVideos.length <= 1}
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z" />
          </svg>
        </button>
      </div>

      {/* 볼륨 컨트롤 */}
      <div className="flex items-center gap-3 mb-6">
        <svg className="w-5 h-5 opacity-60" fill="currentColor" viewBox="0 0 24 24">
          <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
        </svg>
        <input
          type="range"
          min="0"
          max="100"
          step="1"
          value={volume}
          onChange={(e) => setVolume(parseInt(e.target.value))}
          className="flex-1"
        />
        <span className="text-xs opacity-60 w-8">{volume}%</span>
      </div>

      {/* 플레이리스트 */}
      <div className="pt-4 border-t border-white/10">
        <h3 className="text-sm font-semibold mb-3 opacity-60">
          플레이리스트 ({availableVideos.length}곡)
        </h3>
        <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
          {availableVideos.map((video, index) => (
            <button
              key={video.id}
              onClick={() => setCurrentVideoIndex(index)}
              className={`w-full text-left p-2 rounded-lg transition-all flex items-center gap-2
                ${index === currentVideoIndex 
                  ? "bg-purple-500/20 border border-purple-500/30" 
                  : "hover:bg-white/5 border border-transparent"}`}
            >
              <span className={`w-6 h-6 rounded flex items-center justify-center text-xs font-mono
                ${index === currentVideoIndex ? "bg-purple-500/30 text-purple-300" : "bg-white/5 opacity-50"}`}
              >
                {index + 1}
              </span>
              <div className="flex-1 min-w-0">
                <p className={`text-sm truncate ${index === currentVideoIndex ? "text-purple-300" : ""}`}>
                  {video.title}
                </p>
                <p className="text-xs opacity-50 truncate">{video.artist}</p>
              </div>
              {index === currentVideoIndex && isPlaying && (
                <span className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" />
              )}
            </button>
          ))}
        </div>

        {/* 재생 불가 영상 목록 */}
        {failedVideos.size > 0 && (
          <div className="mt-3 pt-3 border-t border-red-500/20">
            <h4 className="text-xs font-semibold mb-2 text-red-400/60 flex items-center gap-1">
              <span>⚠️</span> 재생 불가 ({failedVideos.size}곡)
            </h4>
            <div className="space-y-1 max-h-24 overflow-y-auto">
              {videos.filter(v => failedVideos.has(v.id)).map((video) => (
                <div
                  key={video.id}
                  className="text-left p-2 rounded-lg bg-red-500/5 border border-red-500/10 flex items-center gap-2 opacity-50"
                >
                  <span className="w-6 h-6 rounded flex items-center justify-center text-xs bg-red-500/10 text-red-400">
                    ✕
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate text-red-300/60 line-through">{video.title}</p>
                    <p className="text-xs opacity-50 truncate">{video.artist}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 안내 및 새 플레이리스트 버튼 */}
      <div className="flex items-center justify-center gap-2 mt-4">
        <p className="text-xs opacity-30">
          {playlistSource || "Loading..."}
        </p>
        <button
          onClick={() => {
            // 캐시 삭제 후 새로고침
            localStorage.removeItem("lofi_playlist_cache");
            window.location.reload();
          }}
          className="text-xs opacity-40 hover:opacity-70 transition-opacity underline"
          title="캐시 삭제 후 새로운 플레이리스트 불러오기"
        >
          🔄 새 플레이리스트
        </button>
      </div>
    </div>
  );
}
