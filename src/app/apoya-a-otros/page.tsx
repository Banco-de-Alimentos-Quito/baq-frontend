import type { Metadata } from "next";
import ApoyaAOtrosCampaign from "@/components/sections/ApoyaAOtrosCampaign";

export const metadata: Metadata = {
  title: "Apoya a otros | Banco de Alimentos Quito",
  description:
    "Súmate como apoyo solidario al centro de acopio del Banco de Alimentos Quito para llevar alimento y ayuda humanitaria a las familias afectadas en Ecuador.",
};

export default function ApoyaAOtrosPage() {
  return (
    <div className="min-h-screen pt-16">
      <ApoyaAOtrosCampaign />
    </div>
  );
}
