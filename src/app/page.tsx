import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Início"
}

export default async function Home() {
  // TODO: Implement the home page logic.

  return (
    <div>
      <h1>
        Olá, Ambisis!
      </h1>
    </div>
  )
}