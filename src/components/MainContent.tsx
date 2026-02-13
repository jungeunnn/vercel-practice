"use client";

import { useState, useCallback } from "react";
import MusicPlayer from "./MusicPlayer";
import BackgroundScene from "./BackgroundScene";
import LoadingSpinner from "./LoadingSpinner";
import TimeClient from "./TimeClient";

export default function MainContent() {
  const [isLoading, setIsLoading] = useState(true);
  const [weatherInfo, setWeatherInfo] = useState<string | null>(null);

  const handleLoadComplete = useCallback((weather: string) => {
    setWeatherInfo(weather);
    // 약간의 지연을 줘서 부드러운 전환
    setTimeout(() => {
      setIsLoading(false);
    }, 300);
  }, []);

  return (
    <>
      {/* 로딩 스피너 */}
      {isLoading && <LoadingSpinner />}

      {/* 분위기 배경 */}
      <BackgroundScene onLoadComplete={handleLoadComplete} />

      {/* 메인 콘텐츠 - 로딩 완료 후 페이드인 */}
      <div
        className={`transition-opacity duration-500 ${
          isLoading ? "opacity-0" : "opacity-100"
        }`}
      >
        {/* 헤더 */}
        <header className="fixed top-0 left-0 right-0 p-6 flex justify-between items-center z-40">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🎧</span>
            <div>
              <h1 className="text-xl font-bold glow-text">Lo-Fi Studio</h1>
              {/* 날씨 정보 - 헤더에 통합 */}
              {weatherInfo && (
                <p className="text-xs opacity-60 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  {weatherInfo}
                </p>
              )}
            </div>
          </div>

          {/* 현재 시간 */}
          <div className="text-right">
            <TimeClient />
          </div>
        </header>

        {/* 뮤직 플레이어 */}
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="z-10">
            <MusicPlayer />
          </div>
        </div>

        {/* 푸터 */}
        <footer className="fixed bottom-6 left-6 text-xs opacity-30 z-40">
          Built with Next.js · Deployed on Vercel
        </footer>
      </div>
    </>
  );
}
