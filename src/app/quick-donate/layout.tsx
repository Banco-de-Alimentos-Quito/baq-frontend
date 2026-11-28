import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Pago de donación | Banco de Alimentos Quito",
};

export default function QuickDonateLayout({ children }: { children: ReactNode }) {
  return children;
}
