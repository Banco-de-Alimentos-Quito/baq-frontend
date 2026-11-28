import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Donación | Banco de Alimentos Quito",
};

export default function DonationLayout({ children }: { children: ReactNode }) {
  return children;
}
