import ProfileCard from "@/components/ProfileCard";
import ThemeToggle from "@/components/ThemeToggle";

export default function Home() {
  const profileData = {
    name: "홍길동",
    title: "Frontend Developer",
    description:
      "React, Next.js, TypeScript를 활용한 웹 개발을 하고 있습니다. Vercel 배포 연습 프로젝트입니다.",
    avatarUrl:
      process.env.NEXT_PUBLIC_AVATAR_URL ||
      "https://avatars.githubusercontent.com/u/0?v=4",
    socialLinks: {
      github: process.env.NEXT_PUBLIC_GITHUB_URL || "https://github.com",
      linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL,
      email: "example@email.com",
    },
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4">
      {/* 테마 토글 - 우상단 고정 */}
      <div className="fixed top-4 right-4">
        <ThemeToggle />
      </div>

      {/* 프로필 카드 */}
      <ProfileCard {...profileData} />

      {/* 푸터 */}
      <footer className="mt-8 text-sm opacity-50">
        Deployed with Vercel
      </footer>
    </main>
  );
}
