import HomeContent from "@/components/home/HomeContent"
import { ThemeToggle } from "@/components/theme-toggle"

export default async function Home() {
  return (
    <div className="container mx-auto py-12 px-32">
      <div className="flex justify-end mb-8">
        <ThemeToggle />
      </div>

      <HomeContent />
    </div>
  )
}