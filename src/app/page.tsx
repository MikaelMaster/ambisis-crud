import HomeContent from "@/components/home/HomeContent"
import { ThemeToggle } from "@/components/theme-toggle"

export default async function Home() {
  return (
    <div className="container mx-auto py-6 px-4 sm:py-8 sm:px-6 lg:py-12 lg:px-32">
      <div className="flex justify-end mb-6 sm:mb-8">
        <ThemeToggle />
      </div>

      <HomeContent />
    </div>
  )
}