import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Opciones de donación | Banco de Alimentos Quito",
};

export default function QuickDonateOptionsLayout({ children }: { children: ReactNode }) {
  return children;
}
