import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Donación mensual | Banco de Alimentos Quito",
};

export default function MonthlyDonationLayout({ children }: { children: ReactNode }) {
  return children;
}
