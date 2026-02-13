"use client";

import { useState, useEffect } from "react";

type Scene = "rain" | "cafe" | "night" | "forest";

interface SceneConfig {
  id: Scene;
  name: string;
  emoji: string;
  gradient: string;
  particles: "rain" | "stars" | "leaves" | "steam";
  weather?: string[]; // 해당 날씨 조건들
}

const scenes: SceneConfig[] = [
  {
    id: "rain",
    name: "비 오는 창가",
    emoji: "🌧️",
    gradient: "from-slate-800 via-slate-700 to-slate-900",
    particles: "rain",
    weather: ["Rain", "Drizzle", "Thunderstorm"],
  },
  {
    id: "cafe",
    name: "아늑한 카페",
    emoji: "☕",
    gradient: "from-amber-900 via-orange-900 to-stone-900",
    particles: "steam",
    weather: ["Clouds", "Mist", "Fog", "Haze"],
  },
  {
    id: "night",
    name: "밤하늘",
    emoji: "🌙",
    gradient: "from-indigo-950 via-purple-950 to-slate-950",
    particles: "stars",
    weather: ["Clear"],
  },
  {
    id: "forest",
    name: "숲속",
    emoji: "🌲",
    gradient: "from-emerald-900 via-green-900 to-teal-950",
    particles: "leaves",
    weather: ["Snow", "Wind"],
  },
];

// 시드 기반 의사 난수 생성기 (hydration 에러 방지)
function seededRandom(seed: number): () => number {
  return function () {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
}

// 파티클 데이터 생성 (고정 시드 사용)
function generateRaindrops(count: number) {
  const random = seededRandom(12345);
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: random() * 100,
    delay: random() * 5,
    duration: 0.8 + random() * 0.4,
    opacity: 0.3 + random() * 0.5,
  }));
}

function generateStars(count: number) {
  const random = seededRandom(67890);
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: random() * 100,
    top: random() * 100,
    size: 1 + random() * 3,
    delay: random() * 3,
    duration: 2 + random() * 2,
  }));
}

function generateLeaves(count: number) {
  const random = seededRandom(11111);
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: random() * 100,
    delay: random() * 8,
    duration: 8 + random() * 4,
    size: 10 + random() * 10,
    rotation: random() * 360,
  }));
}

function generateSteam(count: number) {
  const random = seededRandom(22222);
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: 40 + random() * 20,
    delay: random() * 3,
    duration: 3 + random() * 2,
    size: 20 + random() * 30,
  }));
}

// 미리 생성된 파티클 데이터 (한 번만 생성)
const raindrops = generateRaindrops(100);
const stars = generateStars(80);
const leaves = generateLeaves(20);
const steam = generateSteam(15);

interface BackgroundSceneProps {
  onLoadComplete?: (weatherInfo: string) => void;
}

export default function BackgroundScene({ onLoadComplete }: BackgroundSceneProps) {
  const [currentScene, setCurrentScene] = useState<Scene | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // 날씨 API로 현재 날씨 가져오기
  useEffect(() => {
    const fetchWeather = async () => {
      try {
        // 사용자 위치 가져오기
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            timeout: 5000,
            maximumAge: 300000, // 5분 캐시
          });
        });

        const { latitude, longitude } = position.coords;

        // OpenWeatherMap API (무료 티어)
        const API_KEY = process.env.NEXT_PUBLIC_WEATHER_API_KEY;
        
        if (!API_KEY) {
          // API 키 없으면 시간 기반으로 설정
          const timeInfo = setSceneByTime();
          setIsLoaded(true);
          onLoadComplete?.(timeInfo);
          return;
        }

        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}`
        );

        if (!response.ok) throw new Error("Weather API error");

        const data = await response.json();
        const weatherMain = data.weather[0]?.main;
        const weatherInfoStr = `${data.name}: ${weatherMain}`;

        // 날씨에 맞는 씬 찾기
        const matchedScene = scenes.find((scene) =>
          scene.weather?.includes(weatherMain)
        );
        if (matchedScene) {
          setCurrentScene(matchedScene.id);
        } else {
          // 매칭되는 날씨가 없으면 시간 기반
          setSceneByTime();
        }
        setIsLoaded(true);
        onLoadComplete?.(weatherInfoStr);
      } catch {
        // 위치 권한 거부되거나 API 실패시 시간 기반으로 설정
        const timeInfo = setSceneByTime();
        setIsLoaded(true);
        onLoadComplete?.(timeInfo);
      }
    };

    const setSceneByTime = (): string => {
      const hour = new Date().getHours();
      if (hour >= 22 || hour < 6) {
        // 밤 (22시 ~ 6시)
        setCurrentScene("night");
        return "🌙 밤 시간";
      } else if (hour >= 6 && hour < 12) {
        // 아침 (6시 ~ 12시)
        setCurrentScene("forest");
        return "🌅 아침 시간";
      } else if (hour >= 12 && hour < 18) {
        // 오후 (12시 ~ 18시)
        setCurrentScene("cafe");
        return "☀️ 오후 시간";
      } else {
        // 저녁 (18시 ~ 22시)
        setCurrentScene("rain");
        return "🌆 저녁 시간";
      }
    };

    fetchWeather();
  }, [onLoadComplete]);

  // 로딩 중이면 아무것도 렌더링하지 않음 (LoadingSpinner가 표시됨)
  if (!currentScene || !isLoaded) {
    return null;
  }

  const activeScene = scenes.find((s) => s.id === currentScene)!;

  return (
    <>
      {/* 배경 그라데이션 - 페이드인 효과 */}
      <div
        className={`fixed inset-0 bg-gradient-to-br ${activeScene.gradient} transition-all duration-1000 -z-20 animate-fadeIn`}
      />

      {/* 파티클 효과 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        {/* 비 */}
        {activeScene.particles === "rain" &&
          raindrops.map((drop) => (
            <div
              key={drop.id}
              className="raindrop"
              style={{
                left: `${drop.left}%`,
                animationDelay: `${drop.delay}s`,
                animationDuration: `${drop.duration}s`,
                opacity: drop.opacity,
              }}
            />
          ))}

        {/* 별 */}
        {activeScene.particles === "stars" &&
          stars.map((star) => (
            <div
              key={star.id}
              className="absolute rounded-full bg-white"
              style={{
                left: `${star.left}%`,
                top: `${star.top}%`,
                width: `${star.size}px`,
                height: `${star.size}px`,
                animation: `float ${star.duration}s ease-in-out ${star.delay}s infinite`,
                boxShadow: `0 0 ${star.size * 2}px rgba(255, 255, 255, 0.8)`,
              }}
            />
          ))}

        {/* 나뭇잎 */}
        {activeScene.particles === "leaves" &&
          leaves.map((leaf) => (
            <div
              key={leaf.id}
              className="absolute"
              style={{
                left: `${leaf.left}%`,
                fontSize: `${leaf.size}px`,
                animation: `rain ${leaf.duration}s linear ${leaf.delay}s infinite`,
                transform: `rotate(${leaf.rotation}deg)`,
              }}
            >
              🍃
            </div>
          ))}

        {/* 스팀/연기 */}
        {activeScene.particles === "steam" &&
          steam.map((s) => (
            <div
              key={s.id}
              className="absolute rounded-full bg-white/10 blur-xl"
              style={{
                left: `${s.left}%`,
                bottom: "10%",
                width: `${s.size}px`,
                height: `${s.size}px`,
                animation: `float ${s.duration}s ease-in-out ${s.delay}s infinite reverse`,
              }}
            />
          ))}
      </div>

      {/* 창문 프레임 (비 오는 창가) */}
      {currentScene === "rain" && (
        <div className="fixed inset-0 pointer-events-none -z-5">
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[90vw] h-[80vh] max-w-4xl border-8 border-stone-800/50 rounded-lg" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-slate-900/30" />
        </div>
      )}
    </>
  );
}
