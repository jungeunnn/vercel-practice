"use client";

import { useState, useEffect, useCallback, useRef } from "react";

type Scene = "sunny" | "cloudy" | "rain" | "sunset" | "night" | "snow";

interface SceneConfig {
  id: Scene;
  name: string;
  emoji: string;
  gradient: string;
  particles: "sun" | "clouds" | "rain" | "glow" | "stars" | "snow";
  weather?: string[];
  timeRange?: { start: number; end: number };
}

const scenes: SceneConfig[] = [
  {
    id: "sunny",
    name: "맑은 하늘",
    emoji: "☀️",
    gradient: "from-sky-400 via-blue-500 to-cyan-600",
    particles: "sun",
    weather: ["Clear"],
    timeRange: { start: 6, end: 17 },
  },
  {
    id: "cloudy",
    name: "흐린 날",
    emoji: "☁️",
    gradient: "from-slate-500 via-gray-600 to-zinc-700",
    particles: "clouds",
    weather: ["Clouds", "Mist", "Fog", "Haze", "Smoke", "Dust"],
  },
  {
    id: "rain",
    name: "비 오는 날",
    emoji: "🌧️",
    gradient: "from-slate-700 via-slate-800 to-gray-900",
    particles: "rain",
    weather: ["Rain", "Drizzle", "Thunderstorm"],
  },
  {
    id: "sunset",
    name: "노을",
    emoji: "🌅",
    gradient: "from-orange-500 via-rose-600 to-purple-800",
    particles: "glow",
    weather: ["Clear"],
    timeRange: { start: 17, end: 20 },
  },
  {
    id: "night",
    name: "밤하늘",
    emoji: "🌙",
    gradient: "from-indigo-950 via-purple-950 to-slate-950",
    particles: "stars",
    weather: ["Clear"],
    timeRange: { start: 20, end: 6 },
  },
  {
    id: "snow",
    name: "눈 오는 날",
    emoji: "❄️",
    gradient: "from-slate-300 via-blue-200 to-gray-400",
    particles: "snow",
    weather: ["Snow"],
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

function generateSnowflakes(count: number) {
  const random = seededRandom(33333);
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: random() * 100,
    delay: random() * 8,
    duration: 4 + random() * 4,
    size: 4 + random() * 8,
    opacity: 0.5 + random() * 0.5,
  }));
}

function generateClouds(count: number) {
  const random = seededRandom(44444);
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: random() * 120 - 10,
    top: 10 + random() * 40,
    size: 60 + random() * 80,
    delay: random() * 20,
    duration: 30 + random() * 30,
    opacity: 0.2 + random() * 0.3,
  }));
}

function generateGlowParticles(count: number) {
  const random = seededRandom(66666);
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: random() * 100,
    top: random() * 100,
    size: 2 + random() * 4,
    delay: random() * 5,
    duration: 3 + random() * 4,
    color: random() > 0.5 ? "orange" : "pink",
  }));
}

// 미리 생성된 파티클 데이터 (한 번만 생성)
const raindrops = generateRaindrops(100);
const stars = generateStars(80);
const snowflakes = generateSnowflakes(60);
const clouds = generateClouds(8);
const glowParticles = generateGlowParticles(30);

interface BackgroundSceneProps {
  onLoadComplete?: (weatherInfo: string) => void;
}

// 배경 업데이트 주기 (30분 = 1800000ms)
const UPDATE_INTERVAL = 30 * 60 * 1000;

export default function BackgroundScene({ onLoadComplete }: BackgroundSceneProps) {
  const [currentScene, setCurrentScene] = useState<Scene | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const lastWeatherRef = useRef<string>("");
  const isFirstLoad = useRef(true);

  // 날씨/시간 확인 및 배경 업데이트
  const updateWeatherAndScene = useCallback(async () => {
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
        if (isFirstLoad.current) {
          setIsLoaded(true);
          onLoadComplete?.(timeInfo);
          isFirstLoad.current = false;
        }
        return;
      }

      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}`
      );

      if (!response.ok) throw new Error("Weather API error");

      const data = await response.json();
      const weatherMain = data.weather[0]?.main;
      const hour = new Date().getHours();
      const timeOfDay = hour >= 20 || hour < 6 ? "밤" : hour >= 17 ? "저녁" : hour >= 12 ? "오후" : "오전";
      const weatherInfoStr = `${data.name}: ${weatherMain} (${timeOfDay})`;

      // 날씨 + 시간 조합으로 씬 결정
      const selectedScene = getSceneForWeatherAndTime(weatherMain);
      
      // 씬이 변경되었을 때만 업데이트
      if (lastWeatherRef.current !== `${selectedScene}-${timeOfDay}`) {
        setCurrentScene(selectedScene);
        lastWeatherRef.current = `${selectedScene}-${timeOfDay}`;
        
        if (!isFirstLoad.current) {
          console.log(`배경 변경: ${selectedScene} (${timeOfDay})`);
        }
      }
      
      if (isFirstLoad.current) {
        setIsLoaded(true);
        onLoadComplete?.(weatherInfoStr);
        isFirstLoad.current = false;
      }
    } catch {
      // 위치 권한 거부되거나 API 실패시 시간 기반으로 설정
      const timeInfo = setSceneByTime();
      if (isFirstLoad.current) {
        setIsLoaded(true);
        onLoadComplete?.(timeInfo);
        isFirstLoad.current = false;
      }
    }
  }, [onLoadComplete]);

  // 초기 로드 및 주기적 업데이트
  useEffect(() => {
    // 초기 로드
    updateWeatherAndScene();
    
    // 30분마다 날씨/시간 확인
    const intervalId = setInterval(() => {
      updateWeatherAndScene();
    }, UPDATE_INTERVAL);
    
    return () => clearInterval(intervalId);
  }, [updateWeatherAndScene]);

  // 시간 기반 씬 설정 함수 (컴포넌트 외부에서 사용하기 위해 여기서 정의)
  const setSceneByTime = (): string => {
    const hour = new Date().getHours();
    if (hour >= 20 || hour < 6) {
      setCurrentScene("night");
      return "🌙 밤 시간";
    } else if (hour >= 17 && hour < 20) {
      setCurrentScene("sunset");
      return "🌅 해질녘";
    } else {
      setCurrentScene("sunny");
      return "☀️ 낮 시간";
    }
  };

  const getSceneForWeatherAndTime = (weatherMain: string): Scene => {
    const hour = new Date().getHours();
    
    if (["Rain", "Drizzle", "Thunderstorm"].includes(weatherMain)) {
      return "rain";
    }
    if (weatherMain === "Snow") {
      return "snow";
    }
    if (["Clouds", "Mist", "Fog", "Haze", "Smoke", "Dust"].includes(weatherMain)) {
      return "cloudy";
    }
    
    if (weatherMain === "Clear") {
      if (hour >= 20 || hour < 6) return "night";
      if (hour >= 17 && hour < 20) return "sunset";
      return "sunny";
    }
    
    if (hour >= 20 || hour < 6) return "night";
    if (hour >= 17 && hour < 20) return "sunset";
    return "sunny";
  };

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
        {/* 햇살 (맑은 날) */}
        {/* 맑은 날 - 부드러운 빛 입자만 */}
        {activeScene.particles === "sun" &&
          glowParticles.slice(0, 15).map((p) => (
            <div
              key={p.id}
              className="absolute rounded-full bg-white/20"
              style={{
                left: `${p.left}%`,
                top: `${p.top}%`,
                width: `${p.size * 3}px`,
                height: `${p.size * 3}px`,
                filter: "blur(8px)",
                animation: `twinkle ${p.duration + 2}s ease-in-out ${p.delay}s infinite`,
              }}
            />
          ))}

        {/* 구름 (흐린 날) - 미니멀한 안개 느낌 */}
        {activeScene.particles === "clouds" &&
          clouds.map((cloud) => (
            <div
              key={cloud.id}
              className="absolute rounded-full bg-white/10"
              style={{
                left: `${cloud.left}%`,
                top: `${cloud.top}%`,
                width: `${cloud.size * 1.5}px`,
                height: `${cloud.size}px`,
                filter: "blur(40px)",
                opacity: cloud.opacity * 0.7,
              }}
            />
          ))}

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

        {/* 노을 - 부드러운 글로우 입자만 */}
        {activeScene.particles === "glow" &&
          glowParticles.map((p) => (
            <div
              key={p.id}
              className="absolute rounded-full"
              style={{
                left: `${p.left}%`,
                top: `${p.top}%`,
                width: `${p.size * 2}px`,
                height: `${p.size * 2}px`,
                backgroundColor: p.color === "orange" ? "rgba(251, 146, 60, 0.15)" : "rgba(244, 114, 182, 0.15)",
                filter: "blur(4px)",
                animation: `twinkle ${p.duration + 1}s ease-in-out ${p.delay}s infinite`,
              }}
            />
          ))}

        {/* 별 (밤하늘) - 작은 점들만 */}
        {activeScene.particles === "stars" &&
          stars.map((star) => (
            <div
              key={star.id}
              className="absolute rounded-full bg-white"
              style={{
                left: `${star.left}%`,
                top: `${star.top}%`,
                width: `${Math.max(1, star.size * 0.5)}px`,
                height: `${Math.max(1, star.size * 0.5)}px`,
                animation: `twinkle ${star.duration}s ease-in-out ${star.delay}s infinite`,
                boxShadow: `0 0 ${star.size}px rgba(255, 255, 255, 0.6)`,
              }}
            />
          ))}

        {/* 눈 */}
        {activeScene.particles === "snow" &&
          snowflakes.map((flake) => (
            <div
              key={flake.id}
              className="absolute rounded-full bg-white"
              style={{
                left: `${flake.left}%`,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                opacity: flake.opacity,
                animation: `rain ${flake.duration}s linear ${flake.delay}s infinite`,
                boxShadow: "0 0 4px rgba(255, 255, 255, 0.8)",
              }}
            />
          ))}
      </div>

      {/* 오버레이 효과 */}
      {currentScene === "rain" && (
        <div className="fixed inset-0 pointer-events-none -z-5">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-slate-900/40" />
        </div>
      )}
      {currentScene === "snow" && (
        <div className="fixed inset-0 pointer-events-none -z-5">
          <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent" />
        </div>
      )}
      {currentScene === "sunset" && (
        <div className="fixed inset-0 pointer-events-none -z-5">
          <div className="absolute inset-0 bg-gradient-to-t from-orange-900/20 to-transparent" />
        </div>
      )}
    </>
  );
}
