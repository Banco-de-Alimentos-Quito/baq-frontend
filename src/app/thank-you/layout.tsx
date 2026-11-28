import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Gracias por tu donación | Banco de Alimentos Quito",
};

export default function ThankYouLayout({ children }: { children: ReactNode }) {
  return children;
}
