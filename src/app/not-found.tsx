import type { Metadata } from "next";
import { NotFoundGame } from "@/components/not-found-game";

export const metadata: Metadata = { title: "Not found · Li Junyu" };

export default function NotFound() {
  return <NotFoundGame />;
}
