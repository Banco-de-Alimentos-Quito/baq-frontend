"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Copy,
  Check,
  Upload,
  RefreshCw,
  Building2,
  ArrowRight,
  Phone,
  Mail,
  HelpCircle,
  Clock,
  Users,
  Info,
} from "lucide-react";
import {
  MembresiaHuevoZenService,
  EstadoSemanaResponse,
} from "../membresias-huevo-zen/services/membresiaService";

export default function CompradoresRecurrentesHuevoZenPage() {
  // ── Estados del formulario (3 datos del Excel + foto del comprobante) ──
  const [nombre, setNombre] = useState("");
  const [cedula, setCedula] = useState("");
  const [celular, setCelular] = useState("");
  const [comprobanteFile, setComprobanteFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // ── Estados de envío ──
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // ── Estado de campaña activa y cupos (compartido con el sistema de campañas) ──
  const [estadoSemana, setEstadoSemana] = useState<EstadoSemanaResponse | null>(null);
  const [loadingEstado, setLoadingEstado] = useState(true);

  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  useEffect(() => {
    const fetchEstado = async () => {
      try {
        const est = await MembresiaHuevoZenService.obtenerEstadoSemana();
        setEstadoSemana(est);
      } catch (err) {
        console.error("Error al cargar estado de campaña:", err);
      } finally {
        setLoadingEstado(false);
      }
    };
    fetchEstado();
  }, []);

  const campanaActiva = estadoSemana?.campana_activa ?? null;
  const proximaCampana = estadoSemana?.proxima_campana ?? null;
  const diaEsAbierto = estadoSemana?.abierto_por_dia ?? false;
  const limiteCupos = estadoSemana?.limite_cupos ?? 130;
  const cuposEstanAgotados = estadoSemana?.cupos_agotados ?? false;
  const totalInscritos = estadoSemana?.total_inscritos ?? 0;
  const cuposDisponibles =
    estadoSemana?.cupos_disponibles ?? Math.max(0, limiteCupos - totalInscritos);
  const estaAbierto = !loadingEstado && (estadoSemana?.abierto ?? false);

  const rangoFechasTexto =
    campanaActiva?.rango_fechas_texto ||
    estadoSemana?.rango_fechas_texto ||
    proximaCampana?.rango_fechas_texto ||
    null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setComprobanteFile(file);
      if (file.type.startsWith("image/")) {
        setPreviewUrl(URL.createObjectURL(file));
      } else {
        setPreviewUrl(null);
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setComprobanteFile(file);
      if (file.type.startsWith("image/")) {
        setPreviewUrl(URL.createObjectURL(file));
      } else {
        setPreviewUrl(null);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!estaAbierto) {
      setErrorMessage("Las inscripciones no están disponibles en este momento.");
      return;
    }

    if (!nombre.trim()) {
      setErrorMessage("Por favor ingresa tu nombre completo.");
      return;
    }

    if (!cedula.trim()) {
      setErrorMessage("Por favor ingresa tu número de cédula.");
      return;
    }

    if (!celular.trim()) {
      setErrorMessage("Por favor ingresa tu número de celular.");
      return;
    }

    if (!comprobanteFile) {
      setErrorMessage("Por favor sube la imagen de tu comprobante de pago.");
      return;
    }

    setIsSubmitting(true);
    try {
      await MembresiaHuevoZenService.registrarCompradorRecurrente(
        nombre,
        cedula,
        celular,
        comprobanteFile
      );
      setSubmitSuccess(true);
    } catch (err: any) {
      setErrorMessage(err.message || "Ocurrió un error al registrar tu comprobante.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full min-h-screen relative bg-slate-50 text-slate-800 font-sans overflow-x-hidden pt-6 pb-12">
      <div className="absolute inset-0 bg-gradient-to-br from-amber-50/40 via-white to-slate-100/80 pointer-events-none" />

      <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6">
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/50 animate-in fade-in duration-300">
          {/* ── CABECERA CENTRADA: LOGOS + TÍTULO ── */}
          <div className="flex flex-col items-center text-center space-y-3 mb-5">
            <div className="flex items-center justify-center gap-4 py-1">
              <Link href="/" className="hover:opacity-90 transition-opacity">
                <Image
                  src="/logo2.png"
                  alt="Banco de Alimentos Quito"
                  width={110}
                  height={42}
                  className="h-9 w-auto object-contain"
                  priority
                />
              </Link>
              <div className="h-6 w-px bg-gray-200" />
              <Link href="/huevos-zen" className="hover:opacity-90 transition-opacity">
                <Image
                  src="/huevos-zen-logo.png"
                  alt="Huevos Zen"
                  width={100}
                  height={42}
                  className="h-8 w-auto object-contain"
                  priority
                />
              </Link>
            </div>

            <div>
              <span className="inline-block bg-indigo-100 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2">
                Compradores Recurrentes
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#2F3388] tracking-tight">
                Membresía Huevo Zen
              </h1>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm text-gray-600 max-w-lg mx-auto">
              <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-3.5 text-amber-950 text-left sm:text-center">
                <p className="font-bold text-amber-900 text-xs sm:text-[13px] mb-1 flex items-center justify-center gap-1.5">
                  <span>🥚</span> Objetivo del Programa
                </p>
                <p className="leading-relaxed text-xs text-amber-900/90 font-medium">
                  El valor aportado corresponde a la cubeta de huevos de gallinas libres de jaula. El producto adicional entregado es para consumo inmediato y se otorga en calidad de donación solidaria.
                </p>
              </div>

              <p className="text-gray-600 leading-relaxed text-xs text-left sm:text-center px-1">
                <strong className="text-gray-800 font-semibold">Cubeta de 12 Huevos Zen:</strong>{" "}
                Huevos agroecológicos de máxima frescura, 100% libres de jaula y con certificación de bienestar animal. Con cada entrega semanal fortaleces la nutrición infantil a través del Banco de Alimentos Quito.
              </p>
            </div>
          </div>

          {/* ── TÉRMINOS Y CONDICIONES ── */}
          <div className="mb-5 bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-gray-700 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-blue-600" />
                Términos y Condiciones Importantes
              </span>
              <span className="text-[10px] text-gray-400">Pasa el cursor o toca cada punto</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div
                className="bg-white border border-gray-200 p-2.5 rounded-xl relative group cursor-help transition hover:border-amber-400"
                onClick={() => setActiveTooltip(activeTooltip === "no_retiran" ? null : "no_retiran")}
              >
                <div className="flex items-center justify-between text-gray-700 font-semibold text-xs">
                  <span className="truncate">¿Si no retiran?</span>
                  <HelpCircle className="w-3.5 h-3.5 text-amber-500 animate-pulse shrink-0" />
                </div>
                <div
                  className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-gray-900 text-white text-[11px] leading-relaxed rounded-xl z-30 shadow-2xl transition-all pointer-events-none ${
                    activeTooltip === "no_retiran" ? "block opacity-100" : "hidden group-hover:block group-hover:opacity-100"
                  }`}
                >
                  <p className="font-bold text-amber-300 mb-1 border-b border-gray-700 pb-1">
                    Entrega y Retiro
                  </p>
                  <p>
                    Las cubetas deben retirarse en la fecha y horario asignados. Al ser un producto alimenticio perecedero, si no es retirado a tiempo no se acumula ni se garantiza su reserva para semanas posteriores.
                  </p>
                  <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
                </div>
              </div>

              <div
                className="bg-white border border-gray-200 p-2.5 rounded-xl relative group cursor-help transition hover:border-amber-400"
                onClick={() => setActiveTooltip(activeTooltip === "incompleto" ? null : "incompleto")}
              >
                <div className="flex items-center justify-between text-gray-700 font-semibold text-xs">
                  <span className="truncate">Valor incompleto</span>
                  <HelpCircle className="w-3.5 h-3.5 text-amber-500 animate-pulse shrink-0" />
                </div>
                <div
                  className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-gray-900 text-white text-[11px] leading-relaxed rounded-xl z-30 shadow-2xl transition-all pointer-events-none ${
                    activeTooltip === "incompleto" ? "block opacity-100" : "hidden group-hover:block group-hover:opacity-100"
                  }`}
                >
                  <p className="font-bold text-amber-300 mb-1 border-b border-gray-700 pb-1">
                    Valor de Transferencia
                  </p>
                  <p>
                    El comprobante debe coincidir exactamente con el valor establecido. Comprobantes con valores incompletos no garantizan la entrega ni reserva de la cubeta hasta completar el pago total.
                  </p>
                  <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
                </div>
              </div>

              <div
                className="bg-white border border-gray-200 p-2.5 rounded-xl relative group cursor-help transition hover:border-amber-400"
                onClick={() => setActiveTooltip(activeTooltip === "adicional" ? null : "adicional")}
              >
                <div className="flex items-center justify-between text-gray-700 font-semibold text-xs">
                  <span className="truncate">Producto adicional</span>
                  <HelpCircle className="w-3.5 h-3.5 text-amber-500 animate-pulse shrink-0" />
                </div>
                <div
                  className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-gray-900 text-white text-[11px] leading-relaxed rounded-xl z-30 shadow-2xl transition-all pointer-events-none ${
                    activeTooltip === "adicional" ? "block opacity-100" : "hidden group-hover:block group-hover:opacity-100"
                  }`}
                >
                  <p className="font-bold text-amber-300 mb-1 border-b border-gray-700 pb-1">
                    Producto Adicional Donado
                  </p>
                  <p>
                    El producto adicional es de consumo inmediato y es donado, por lo que no garantiza reposición bajo ninguna circunstancia.
                  </p>
                  <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
                </div>
              </div>

              <div
                className="bg-white border border-gray-200 p-2.5 rounded-xl relative group cursor-help transition hover:border-amber-400"
                onClick={() => setActiveTooltip(activeTooltip === "horario" ? null : "horario")}
              >
                <div className="flex items-center justify-between text-gray-700 font-semibold text-xs">
                  <span className="truncate">
                    {campanaActiva?.rango_fechas_texto || "Fechas de campaña"}
                  </span>
                  <HelpCircle className="w-3.5 h-3.5 text-amber-500 animate-pulse shrink-0" />
                </div>
                <div
                  className={`absolute bottom-full right-0 sm:left-1/2 sm:-translate-x-1/2 mb-2 w-64 p-3 bg-gray-900 text-white text-[11px] leading-relaxed rounded-xl z-30 shadow-2xl transition-all pointer-events-none ${
                    activeTooltip === "horario" ? "block opacity-100" : "hidden group-hover:block group-hover:opacity-100"
                  }`}
                >
                  <p className="font-bold text-amber-300 mb-1 border-b border-gray-700 pb-1">
                    Días Habilitados
                  </p>
                  <p>
                    {campanaActiva ? (
                      <>
                        Campaña vigente: <strong>{campanaActiva.rango_fechas_texto || `${campanaActiva.fecha_inicio} al ${campanaActiva.fecha_fin}`}</strong> (o hasta agotar los {limiteCupos} cupos).
                      </>
                    ) : proximaCampana ? (
                      <>
                        Próxima campaña programada: <strong>{proximaCampana.rango_fechas_texto || `${proximaCampana.fecha_inicio} al ${proximaCampana.fecha_fin}`}</strong> ({proximaCampana.limite_cupos} cupos).
                      </>
                    ) : (
                      <>
                        El registro se habilita únicamente durante las fechas definidas para cada campaña activa (o hasta agotar cupos).
                      </>
                    )}
                  </p>
                  <div className="absolute top-full right-4 sm:left-1/2 sm:-translate-x-1/2 border-4 border-transparent border-t-gray-900" />
                </div>
              </div>
            </div>
          </div>

          {/* ── DATOS BANCARIOS ── */}
          <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-3.5 mb-5 text-xs text-emerald-950">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-bold text-emerald-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                Datos para Depósito o Transferencia
              </h4>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1.5 gap-x-4 text-xs">
              <p>
                <span className="font-bold text-gray-700">Banco:</span> Banco Pichincha
              </p>
              <div className="flex items-center justify-between">
                <p>
                  <span className="font-bold text-gray-700">Cuenta:</span>{" "}
                  <span className="font-mono font-bold text-emerald-900">2100282579</span> (Cta. Corriente)
                </p>
                <button
                  type="button"
                  onClick={() => handleCopy("2100282579", "cta")}
                  className="p-1 text-emerald-700 hover:text-emerald-900 rounded hover:bg-emerald-100 transition"
                  title="Copiar cuenta"
                >
                  {copiedKey === "cta" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <p>
                  <span className="font-bold text-gray-700">RUC:</span>{" "}
                  <span className="font-mono font-bold text-gray-900">1791921429001</span>
                </p>
                <button
                  type="button"
                  onClick={() => handleCopy("1791921429001", "ruc")}
                  className="p-1 text-emerald-700 hover:text-emerald-900 rounded hover:bg-emerald-100 transition"
                  title="Copiar RUC"
                >
                  {copiedKey === "ruc" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <p>
                <span className="font-bold text-gray-700">A nombre de:</span> Banco de Alimentos Quito
              </p>
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-1">
                  <Phone className="w-3 h-3 text-emerald-600" />
                  <span className="font-bold text-gray-700">Teléfono:</span>{" "}
                  <a href="tel:0987954289" className="hover:underline font-mono text-emerald-950 font-semibold">
                    0987954289
                  </a>
                </p>
                <button
                  type="button"
                  onClick={() => handleCopy("0987954289", "tel")}
                  className="p-1 text-emerald-700 hover:text-emerald-900 rounded hover:bg-emerald-100 transition"
                  title="Copiar teléfono"
                >
                  {copiedKey === "tel" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <p className="flex items-center gap-1">
                <Mail className="w-3 h-3 text-emerald-600" />
                <span className="font-bold text-gray-700">Correo:</span> sostenibilidad@baq.ec
              </p>
            </div>
          </div>

          {/* ── BARRA DE DISPONIBILIDAD Y CUPOS ── */}
          {loadingEstado ? (
            <div className="mb-5 p-4 rounded-2xl border border-slate-200 bg-slate-50 text-slate-600 text-xs flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin text-[#ED6F1D]" />
              <span>Consultando disponibilidad de la campaña actual...</span>
            </div>
          ) : (
            <div className="mb-5 p-3 rounded-2xl border transition-all text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-blue-50/70 border-blue-200 text-blue-900">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-600 shrink-0" />
                <span>
                  <strong className="font-bold">
                    {campanaActiva ? "Cupos de Campaña:" : "Estado de Campaña:"}
                  </strong>{" "}
                  {campanaActiva
                    ? `${cuposDisponibles} disponibles de ${limiteCupos} cubetas`
                    : "Sin campaña activa en este momento"}
                </span>
              </div>
              {rangoFechasTexto && (
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-700">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {campanaActiva ? rangoFechasTexto : `Próxima: ${rangoFechasTexto}`}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* ── CASO A: CAMPAÑA CERRADA ── */}
          {!loadingEstado && !diaEsAbierto && (
            <div className="p-6 bg-amber-50 border border-amber-200 rounded-3xl text-center space-y-3 mb-4 animate-in fade-in duration-300">
              <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-amber-900">Inscripciones Cerradas</h3>
              {proximaCampana ? (
                <>
                  <p className="text-xs sm:text-sm text-amber-800 max-w-md mx-auto leading-relaxed">
                    El formulario de registro se habilitará del{" "}
                    <strong>
                      {proximaCampana.rango_fechas_texto ||
                        `${proximaCampana.fecha_inicio} al ${proximaCampana.fecha_fin}`}
                    </strong>{" "}
                    (o hasta agotar los {proximaCampana.limite_cupos} cupos disponibles).
                  </p>
                  <p className="text-xs text-amber-700 font-medium">
                    Próxima apertura: {proximaCampana.rango_fechas_texto || proximaCampana.fecha_inicio}
                  </p>
                </>
              ) : (
                <p className="text-xs sm:text-sm text-amber-800 max-w-md mx-auto leading-relaxed">
                  Actualmente no hay una campaña de inscripciones activa. Te avisaremos apenas se habiliten las próximas fechas de registro.
                </p>
              )}
            </div>
          )}

          {/* ── CASO B: CUPOS AGOTADOS ── */}
          {!loadingEstado && diaEsAbierto && cuposEstanAgotados && (
            <div className="p-6 bg-rose-50 border border-rose-200 rounded-3xl text-center space-y-3 mb-4 animate-in fade-in duration-300">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-rose-900">
                Cupos Agotados para esta Campaña
              </h3>
              <p className="text-xs sm:text-sm text-rose-800 max-w-md mx-auto leading-relaxed">
                Se han completado los {limiteCupos} cupos disponibles para{" "}
                <strong>{campanaActiva?.nombre || "la campaña actual"}</strong>.
              </p>
              <p className="text-xs text-rose-700 font-medium">
                {proximaCampana
                  ? `Próxima campaña programada: ${proximaCampana.rango_fechas_texto || proximaCampana.fecha_inicio}.`
                  : "Te esperamos en la próxima campaña."}
              </p>
            </div>
          )}

          {/* ── ÉXITO O FORMULARIO ACTIVO (3 DATOS + FOTO COMPROBANTE) ── */}
          {submitSuccess ? (
            <div className="py-8 text-center flex flex-col items-center animate-in fade-in duration-300">
              <div className="w-16 h-16 rounded-full bg-green-50 text-[#8CC541] flex items-center justify-center mb-4 shadow-inner border border-green-200">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="text-2xl font-bold text-[#2F3388] mb-2">¡Registro Recibido!</h3>
              <p className="text-gray-600 text-sm mb-6 max-w-md leading-relaxed">
                Hemos recibido tu comprobante de pago. Tu pedido de la Cubeta de 12 Huevos Zen como Comprador Recurrente está en proceso de confirmación.
              </p>

              <div className="w-full max-w-sm bg-gray-50 border border-gray-200 rounded-2xl p-4 text-xs space-y-2 text-left mb-6">
                <div className="flex justify-between border-b border-gray-200 pb-1.5">
                  <span className="text-gray-500 font-medium">Nombre:</span>
                  <span className="font-bold text-gray-800">{nombre}</span>
                </div>
                <div className="flex justify-between border-b border-gray-200 pb-1.5">
                  <span className="text-gray-500 font-medium">Cédula:</span>
                  <span className="font-mono font-semibold text-gray-800">{cedula}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 font-medium">Celular:</span>
                  <span className="font-mono font-semibold text-gray-800">{celular}</span>
                </div>
              </div>

              <div className="w-full max-w-sm">
                <Link
                  href="/"
                  className="w-full block py-3.5 px-4 bg-[#ED6F1D] hover:bg-[#d85e0f] text-white font-bold rounded-xl text-sm transition-all shadow-md active:scale-95 text-center"
                >
                  Volver al inicio
                </Link>
              </div>
            </div>
          ) : estaAbierto ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* 1. NOMBRE COMPLETO */}
              <div>
                <label htmlFor="nombre-input" className="block text-xs font-bold text-gray-700 mb-1">
                  1. Nombre Completo *
                </label>
                <input
                  id="nombre-input"
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                  placeholder="Ej. María Pérez"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ED6F1D]/40 focus:border-[#ED6F1D] text-sm transition"
                />
              </div>

              {/* 2. CÉDULA DE CIUDADANÍA */}
              <div>
                <label htmlFor="cedula-input" className="block text-xs font-bold text-gray-700 mb-1">
                  2. Cédula de Ciudadanía *
                </label>
                <input
                  id="cedula-input"
                  type="text"
                  value={cedula}
                  onChange={(e) => setCedula(e.target.value)}
                  required
                  placeholder="Ej. 1712345678"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ED6F1D]/40 focus:border-[#ED6F1D] text-sm font-mono transition"
                />
              </div>

              {/* 3. CELULAR */}
              <div>
                <label htmlFor="celular-input" className="block text-xs font-bold text-gray-700 mb-1">
                  3. Celular *
                </label>
                <input
                  id="celular-input"
                  type="tel"
                  value={celular}
                  onChange={(e) => setCelular(e.target.value)}
                  required
                  placeholder="Ej. 0991234567"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ED6F1D]/40 focus:border-[#ED6F1D] text-sm font-mono transition"
                />
              </div>

              {/* 4. FOTO DEL COMPROBANTE */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  4. Comprobante de Transferencia / Depósito *
                </label>
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex flex-col items-center justify-center w-full min-h-[96px] border-2 border-dashed rounded-xl p-3 text-center transition cursor-pointer ${
                    comprobanteFile
                      ? "border-green-400 bg-green-50/50"
                      : "border-gray-300 hover:border-[#ED6F1D] bg-gray-50/50 hover:bg-orange-50/30"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    id="comprobante-file-input"
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  {comprobanteFile ? (
                    <div className="flex items-center gap-3">
                      {previewUrl && (
                        <div className="w-12 h-12 relative rounded-lg overflow-hidden border border-gray-200 shrink-0">
                          <Image src={previewUrl} alt="Preview" fill className="object-cover" />
                        </div>
                      )}
                      <div className="text-left text-xs">
                        <p className="font-bold text-gray-800 truncate max-w-[240px]">
                          {comprobanteFile.name}
                        </p>
                        <p className="text-gray-500">
                          {(comprobanteFile.size / 1024).toFixed(0)} KB · Clic para cambiar
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-1">
                      <Upload className="w-5 h-5 text-gray-400" />
                      <p className="text-xs text-gray-600">
                        <span className="font-bold text-[#ED6F1D]">Haz clic para subir</span> o arrastra y suelta tu comprobante
                      </p>
                      <p className="text-[10px] text-gray-400">JPG, PNG, WEBP o PDF (máx. 10MB)</p>
                    </div>
                  )}
                </div>
              </div>

              {errorMessage && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="pt-2">
                <button
                  id="submit-comprador-btn"
                  type="submit"
                  disabled={
                    isSubmitting ||
                    !nombre.trim() ||
                    !cedula.trim() ||
                    !celular.trim() ||
                    !comprobanteFile
                  }
                  className="w-full py-3.5 px-6 rounded-xl font-bold text-sm text-white bg-[#ED6F1D] hover:bg-[#d85e0f] transition-all shadow-md active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Registrando comprobante...</span>
                    </>
                  ) : (
                    <>
                      <span>Finalizar Registro</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : null}

          {/* ── SECCIÓN DE AYUDA / CONTACTO ── */}
          <div className="mt-6 pt-5 border-t border-slate-200">
            <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 text-center space-y-2">
              <div className="flex items-center justify-center gap-1.5 text-amber-900 font-bold text-xs sm:text-sm">
                <HelpCircle className="w-4 h-4 text-[#ED6F1D] shrink-0" />
                <span>¿Ya hiciste el depósito pero se acabaron los turnos o crees que hubo un error?</span>
              </div>
              <p className="text-amber-800 text-[11px] sm:text-xs leading-relaxed max-w-md mx-auto">
                Por favor comunícate directamente al{" "}
                <a href="tel:0987954289" className="font-bold underline text-amber-950">
                  0987954289
                </a>{" "}
                o escríbenos a{" "}
                <a href="mailto:sostenibilidad@baq.ec" className="font-bold underline text-amber-950">
                  sostenibilidad@baq.ec
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
