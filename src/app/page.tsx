"use server"

import HomeContent from "@/components/home/HomeContent"

export default async function Home() {
  return (
    <div className="container mx-auto py-16 px-32">
      <HomeContent />
    </div>
  )
}