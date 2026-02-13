"use client";

export default function LoadingSpinner() {
  return (
    <div className="fixed inset-0 bg-[#0f0f23] flex items-center justify-center z-50">
      {/* 배경 그라데이션 */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f0f23]" />
      
      {/* 로딩 콘텐츠 */}
      <div className="relative flex flex-col items-center gap-6">
        {/* 비닐 레코드 스피너 */}
        <div className="relative w-24 h-24">
          <div className="w-full h-full rounded-full bg-gradient-to-br from-zinc-800 to-zinc-900 animate-spin-slow flex items-center justify-center shadow-2xl">
            {/* 레코드 그루브 */}
            <div className="absolute inset-3 rounded-full border border-zinc-700/50" />
            <div className="absolute inset-5 rounded-full border border-zinc-700/50" />
            <div className="absolute inset-7 rounded-full border border-zinc-700/50" />
            
            {/* 센터 라벨 */}
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center">
              <span className="text-sm">🎵</span>
            </div>
          </div>
          
          {/* 글로우 효과 */}
          <div className="absolute inset-0 rounded-full bg-purple-500/20 blur-xl animate-pulse" />
        </div>

        {/* 텍스트 */}
        <div className="text-center">
          <p className="text-lg font-medium text-white/80 glow-text">Loading...</p>
          <p className="text-xs text-white/40 mt-1">날씨 정보를 가져오는 중</p>
        </div>

        {/* 이퀄라이저 바 */}
        <div className="flex items-end gap-1 h-6">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="w-1 bg-gradient-to-t from-purple-500 to-cyan-400 rounded-full"
              style={{
                animation: `loadingBar 0.8s ease-in-out ${i * 0.1}s infinite`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
