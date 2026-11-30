'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Building2,
  Check,
  ClipboardCheck,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  Printer,
  QrCode,
  RotateCcw,
  Send,
  ShieldCheck,
  Truck,
  UserPlus,
  Users,
} from 'lucide-react';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

interface BriefFormData {
  // 1. Legal y Sucursal
  razonSocial: string;
  rutEmpresa: string;
  direccionSucursal: string;
  comunaRegion: string;
  horarioLunVie: string;
  horarioSabDom: string;
  googleMapsUrl: string;
  // 2. Equipo
  paulinaRol: string;
  paulinaTelefono: string;
  giordanRol: string;
  giordanTelefono: string;
  gmailSheets: string;
  // 3. Dominio y Correos
  estadoNic: string;
  hostingProveedor: string;
  correosConfirmados: string;
  reenvioCorreos: string;
  // 4. Ventas, Despacho y Pagos
  whatsappVentas: string;
  responsableWhatsapp: string;
  retiroLocalTiempo: string;
  comunasDespacho: string;
  tarifaDespacho: string;
  envioGratisDesde: string;
  despachoRegiones: string;
  datosTransferencia: string;
  estadoTransbank: string;
  // 5. Catálogo y GOLAN
  origenFotosCatalogo: string;
  categoriasPrioritarias: string;
  contactoGolan: string;
  // 6. Regulatorio ISP / SEREMI
  nombreQf: string;
  rutRegistroQf: string;
  resolucionSanitaria: string;
  estadoTramiteIsp: string;
  correoLibroReclamos: string;
  // 7. Redes y Notas
  instagramUrl: string;
  otrasRedes: string;
  notasPrioridades: string;
}

const INITIAL_DATA: BriefFormData = {
  razonSocial: '',
  rutEmpresa: '',
  direccionSucursal: '',
  comunaRegion: '',
  horarioLunVie: '09:00 a 20:00',
  horarioSabDom: 'Sábados 10:00 a 14:00',
  googleMapsUrl: '',
  paulinaRol: 'Dirección Técnica QF / Socia',
  paulinaTelefono: '',
  giordanRol: 'Gestión de Negocios y Finanzas',
  giordanTelefono: '',
  gmailSheets: 'paulinaalbarrana@gmail.com',
  estadoNic: 'Dominio activo a nuestro nombre (listo para conectar DNS)',
  hostingProveedor: '',
  correosConfirmados:
    'contacto@farmaciasvertical.cl, ventas@farmaciasvertical.cl, recetas@farmaciasvertical.cl',
  reenvioCorreos: 'paulinaalbarrana@gmail.com, giordan_miranda@hotmail.com',
  whatsappVentas: '',
  responsableWhatsapp: 'Equipo de mesón',
  retiroLocalTiempo: 'Retiro gratis en mesón (listo en 30–60 min)',
  comunasDespacho: '',
  tarifaDespacho: '',
  envioGratisDesde: '$30.000',
  despachoRegiones: 'Por pagar vía Starken / Blue Express',
  datosTransferencia: '',
  estadoTransbank: 'Ya operamos con Transbank POS en local (habilitar Webpay Plus web)',
  origenFotosCatalogo: 'Exportar listado base desde GOLAN + revisión en Google Sheets',
  categoriasPrioritarias:
    'Dermocosmética, Cuidado Capilar, Cuidado Personal, Insumos/Botiquín y Vitaminas',
  contactoGolan: '',
  nombreQf: 'Paulina Albarrán Araneda',
  rutRegistroQf: '',
  resolucionSanitaria: '',
  estadoTramiteIsp: 'En preparación para ingresar con dominio farmaciasvertical.cl activo',
  correoLibroReclamos: 'recetas@farmaciasvertical.cl',
  instagramUrl: '',
  otrasRedes: '',
  notasPrioridades: '',
};

const STORAGE_KEY = 'fv_kickoff_brief_v1';

const KEY_FIELDS_FOR_PROGRESS: Array<keyof BriefFormData> = [
  'razonSocial',
  'rutEmpresa',
  'direccionSucursal',
  'comunaRegion',
  'paulinaTelefono',
  'giordanTelefono',
  'hostingProveedor',
  'whatsappVentas',
  'comunasDespacho',
  'tarifaDespacho',
  'resolucionSanitaria',
  'nombreQf',
];

export function BriefView() {
  const [form, setForm] = React.useState<BriefFormData>(INITIAL_DATA);
  const [copied, setCopied] = React.useState(false);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<BriefFormData>;
        setForm((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  React.useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    } catch {
      // ignore storage errors
    }
  }, [form, hydrated]);

  const updateField = (field: keyof BriefFormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const filledKeyCount = KEY_FIELDS_FOR_PROGRESS.filter((k) => form[k].trim().length > 0).length;
  const progressPct = Math.round((filledKeyCount / KEY_FIELDS_FOR_PROGRESS.length) * 100);

  const buildSummaryText = React.useCallback(() => {
    return [
      'BRIEF DE INICIO — FARMACIAS VERTICAL (farmaciasvertical.cl)',
      '===========================================================',
      '',
      '1. DATOS LEGALES Y SUCURSAL FÍSICA',
      `• Razón Social: ${form.razonSocial || '(Pendiente)'}`,
      `• RUT Empresa: ${form.rutEmpresa || '(Pendiente)'}`,
      `• Dirección Mesón: ${form.direccionSucursal || '(Pendiente)'}`,
      `• Comuna / Región: ${form.comunaRegion || '(Pendiente)'}`,
      `• Horario Lun–Vie: ${form.horarioLunVie}`,
      `• Horario Sáb/Dom: ${form.horarioSabDom}`,
      `• Google Maps: ${form.googleMapsUrl || '(Por crear/optimizar)'}`,
      '',
      '2. EQUIPO CLIENTE',
      `• Paulina Albarrán Araneda (paulinaalbarrana@gmail.com) — ${form.paulinaRol} · Tel: ${form.paulinaTelefono || '(Pendiente)'}`,
      `• Giordan Miranda Vidal (giordan_miranda@hotmail.com) — ${form.giordanRol} · Tel: ${form.giordanTelefono || '(Pendiente)'}`,
      `• Gmail para Google Sheets: ${form.gmailSheets}`,
      '',
      '3. DOMINIO NIC.CL Y CORREOS CORPORATIVOS',
      `• Estado NIC.cl: ${form.estadoNic}`,
      `• Hosting actual: ${form.hostingProveedor || '(Por revisar)'}`,
      `• Casillas a activar: ${form.correosConfirmados}`,
      `• Reenvío de copias a: ${form.reenvioCorreos}`,
      '',
      '4. VENTAS, DESPACHO Y MEDIOS DE PAGO',
      `• WhatsApp Comercial Mesón: ${form.whatsappVentas || '(Pendiente)'} (${form.responsableWhatsapp})`,
      `• Retiro en local: ${form.retiroLocalTiempo}`,
      `• Comunas despacho propio: ${form.comunasDespacho || '(Pendiente)'}`,
      `• Tarifa despacho / Envío gratis: ${form.tarifaDespacho || '(Pendiente)'} · Gratis desde: ${form.envioGratisDesde}`,
      `• Regiones: ${form.despachoRegiones}`,
      `• Datos transferencia Etapa 1: ${form.datosTransferencia || '(Enviar por interno)'}`,
      `• Estado Transbank Webpay (Mes 2): ${form.estadoTransbank}`,
      '',
      '5. CATÁLOGO INICIAL (50 PRODUCTOS) Y ERP GOLAN',
      `• Categorías salida: ${form.categoriasPrioritarias}`,
      `• Origen fotos/precios: ${form.origenFotosCatalogo}`,
      `• Contacto/estado GOLAN: ${form.contactoGolan || '(Coordinar en Mes 2)'}`,
      '',
      '6. DATOS REGULATORIOS SEREMI / ISP (PREPARACIÓN FASE 2)',
      `• Químico Farmacéutico DT: ${form.nombreQf} · RUT/Reg: ${form.rutRegistroQf || '(Pendiente)'}`,
      `• Resolución Sanitaria Local: ${form.resolucionSanitaria || '(Pendiente)'}`,
      `• Estado trámite ISP: ${form.estadoTramiteIsp}`,
      `• Correo Libro de Reclamos: ${form.correoLibroReclamos}`,
      '',
      '7. REDES Y NOTAS ADICIONALES',
      `• Instagram: ${form.instagramUrl || '(Sin especificar)'} ${form.otrasRedes ? `· Otras: ${form.otrasRedes}` : ''}`,
      `• Notas / Prioridades: ${form.notasPrioridades || '(Sin observaciones adicionales)'}`,
    ].join('\n');
  }, [form]);

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildSummaryText());
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSendWhatsApp = () => {
    const text = buildSummaryText();
    const url = `https://wa.me/56949438288?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleSendEmail = () => {
    const subject = 'Brief de Inicio Completado — Farmacias Vertical';
    const body = buildSummaryText();
    const mailto = `mailto:cristian@tecnovoa.cl?cc=paulinaalbarrana@gmail.com,giordan_miranda@hotmail.com&subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
  };

  const handleReset = () => {
    if (window.confirm('¿Restablecer los campos a los valores iniciales?')) {
      setForm(INITIAL_DATA);
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
    }
  };

  return (
    <div className="bg-bg text-ink min-h-screen print:bg-white">
      {/* Barra superior con progreso en vivo */}
      <div className="border-border bg-surface/95 sticky top-0 z-40 border-b backdrop-blur-md print:hidden">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandLogo href="/brief" />
            <Badge variant="primary" className="hidden sm:inline-flex">
              Kickoff · Brief de Inicio
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link href="/propuesta" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
              <FileText className="text-secondary h-4 w-4" />
              Ver Propuesta
            </Link>
            <Link href="/" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
              <Globe className="text-primary h-4 w-4" />
              Ver Maqueta Tienda
            </Link>
            <Button type="button" variant="secondary" size="sm" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              PDF
            </Button>
            <Button type="button" variant="primary" size="sm" onClick={handleSendWhatsApp}>
              <Send className="h-4 w-4" />
              Enviar Brief
            </Button>
          </div>
        </div>
        <div className="bg-surface-muted h-1 w-full">
          <div
            className="bg-primary h-full transition-all duration-300"
            style={{ width: `${Math.max(8, progressPct)}%` }}
          />
        </div>
      </div>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 print:max-w-none print:space-y-6 print:py-4">
        {/* Encabezado de Bienvenida + Logo Oficial Aprobado */}
        <section className="border-border bg-surface overflow-hidden rounded-[var(--radius-card)] border shadow-[var(--shadow-card)] print:shadow-none">
          <div className="bg-ink px-6 py-7 text-white sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="bg-brand-cyan/25 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wider text-cyan-200 uppercase">
                <ClipboardCheck className="h-4 w-4" />
                Proyecto Aceptado · Levantamiento Etapa 1
              </span>
              <span className="font-mono text-xs text-slate-300">
                Autoguardado automático en este navegador ({progressPct}% completado)
              </span>
            </div>
            <h1 className="font-display mt-4 text-2xl font-extrabold tracking-tight sm:text-4xl">
              Brief de Puesta en Marcha — Farmacias Vertical
            </h1>
            <p className="mt-2 max-w-3xl text-sm text-slate-200 sm:text-base">
              ¡Bienvenidos Paulina y Giordan! Completen los datos que tengan a mano hoy para activar
              sus <strong>correos corporativos</strong>, conectar{' '}
              <strong>farmaciasvertical.cl</strong> y cargar los primeros{' '}
              <strong>50 productos</strong> en esta Semana 1–2. Lo que falte lo resolvemos juntos.
            </p>
          </div>

          {/* Tarjeta de Marca Oficial ya integrada + Destinatarios */}
          <div className="bg-surface-muted/40 grid gap-6 p-6 sm:grid-cols-12 sm:items-center sm:px-8">
            <div className="border-border flex flex-col items-start gap-3 rounded-xl border bg-white p-4 sm:col-span-5">
              <span className="text-primary text-[11px] font-extrabold tracking-wider uppercase">
                Identidad Oficial ya Integrada en la Maqueta
              </span>
              <Image
                src="/brand/logo-farmacias-vertical.png"
                alt="Logo oficial Farmacias Vertical — Precios que alivian"
                width={260}
                height={88}
                priority
                unoptimized
                className="h-16 w-auto object-contain"
              />
              <div className="text-ink-muted flex flex-wrap items-center gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1 font-mono">
                  <span className="inline-block h-3 w-3 rounded-full bg-[#45ABB8]" /> #45ABB8
                </span>
                <span className="inline-flex items-center gap-1 font-mono">
                  <span className="inline-block h-3 w-3 rounded-full bg-[#4B5254]" /> #4B5254
                </span>
                <span>· &ldquo;Precios que alivian&rdquo;</span>
              </div>
            </div>

            <div className="grid gap-3 sm:col-span-7 sm:grid-cols-2">
              <div className="border-border rounded-xl border bg-white p-4">
                <p className="text-primary text-[11px] font-bold tracking-wider uppercase">
                  Contacto Cliente 1
                </p>
                <p className="font-display text-ink mt-1 text-base font-extrabold">
                  Paulina Albarrán Araneda
                </p>
                <p className="text-ink-muted font-mono text-xs">paulinaalbarrana@gmail.com</p>
              </div>
              <div className="border-border rounded-xl border bg-white p-4">
                <p className="text-secondary text-[11px] font-bold tracking-wider uppercase">
                  Contacto Cliente 2
                </p>
                <p className="font-display text-ink mt-1 text-base font-extrabold">
                  Giordan Miranda Vidal
                </p>
                <p className="text-ink-muted font-mono text-xs">giordan_miranda@hotmail.com</p>
              </div>
            </div>
          </div>
        </section>

        {/* Bloque 1: Datos Legales y Sucursal Física */}
        <Card className="p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <div className="bg-primary/10 text-primary rounded-lg p-2">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-primary text-xs font-bold tracking-wider uppercase">Paso 1 de 7</p>
              <h2 className="font-display text-ink text-xl font-extrabold">
                Datos Legales y Sucursal Física (Mesón y Google Maps)
              </h2>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-ink block text-xs font-bold">
                Razón Social del Establecimiento Farmacéutico
              </label>
              <Input
                value={form.razonSocial}
                onChange={(e) => updateField('razonSocial', e.target.value)}
                placeholder="Ej. Comercializadora Farmacéutica Vertical SpA"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">RUT de la Empresa</label>
              <Input
                value={form.rutEmpresa}
                onChange={(e) => updateField('rutEmpresa', e.target.value)}
                placeholder="Ej. 77.XXX.XXX-X"
                className="mt-1 font-mono"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-ink block text-xs font-bold">
                Dirección Exacta de la Farmacia Física (Para retiro en mesón y pie normativo ISP)
              </label>
              <Input
                value={form.direccionSucursal}
                onChange={(e) => updateField('direccionSucursal', e.target.value)}
                placeholder="Calle, número, local/oficina"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">Comuna y Región</label>
              <Input
                value={form.comunaRegion}
                onChange={(e) => updateField('comunaRegion', e.target.value)}
                placeholder="Ej. San Miguel, Región Metropolitana"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">
                Enlace Google Maps actual (si ya tienen ficha creada)
              </label>
              <Input
                value={form.googleMapsUrl}
                onChange={(e) => updateField('googleMapsUrl', e.target.value)}
                placeholder="https://maps.app.goo.gl/... o 'Crear desde cero'"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">
                Horario Atención Lunes a Viernes
              </label>
              <Input
                value={form.horarioLunVie}
                onChange={(e) => updateField('horarioLunVie', e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">
                Horario Sábados / Domingos / Festivos
              </label>
              <Input
                value={form.horarioSabDom}
                onChange={(e) => updateField('horarioSabDom', e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
        </Card>

        {/* Bloque 2: Equipo y Accesos Google Sheets */}
        <Card className="p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <div className="bg-primary/10 text-primary rounded-lg p-2">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-primary text-xs font-bold tracking-wider uppercase">Paso 2 de 7</p>
              <h2 className="font-display text-ink text-xl font-extrabold">
                Equipo Directivo y Acceso a Planilla de Inventario
              </h2>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-ink block text-xs font-bold">
                Rol de Paulina Albarrán Araneda (paulinaalbarrana@gmail.com)
              </label>
              <Input
                value={form.paulinaRol}
                onChange={(e) => updateField('paulinaRol', e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">
                Teléfono / WhatsApp de Paulina
              </label>
              <Input
                value={form.paulinaTelefono}
                onChange={(e) => updateField('paulinaTelefono', e.target.value)}
                placeholder="+56 9 XXXX XXXX"
                className="mt-1 font-mono"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">
                Rol de Giordan Miranda Vidal (giordan_miranda@hotmail.com)
              </label>
              <Input
                value={form.giordanRol}
                onChange={(e) => updateField('giordanRol', e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">
                Teléfono / WhatsApp de Giordan
              </label>
              <Input
                value={form.giordanTelefono}
                onChange={(e) => updateField('giordanTelefono', e.target.value)}
                placeholder="+56 9 XXXX XXXX"
                className="mt-1 font-mono"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-ink block text-xs font-bold">
                Cuenta(s) Gmail para editar la Planilla Maestra de Productos (Google Sheets)
              </label>
              <Input
                value={form.gmailSheets}
                onChange={(e) => updateField('gmailSheets', e.target.value)}
                placeholder="paulinaalbarrana@gmail.com, otro@gmail.com"
                className="mt-1 font-mono"
              />
            </div>
          </div>
        </Card>

        {/* Bloque 3: Dominio NIC.cl y Correos Corporativos */}
        <Card className="p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <div className="bg-primary/10 text-primary rounded-lg p-2">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <p className="text-primary text-xs font-bold tracking-wider uppercase">Paso 3 de 7</p>
              <h2 className="font-display text-ink text-xl font-extrabold">
                Dominio NIC.cl (farmaciasvertical.cl) y Correos Corporativos
              </h2>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-ink block text-xs font-bold">
                Estado del dominio en NIC Chile
              </label>
              <Input
                value={form.estadoNic}
                onChange={(e) => updateField('estadoNic', e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">
                Empresa del Hosting actual (donde crearemos los correos)
              </label>
              <Input
                value={form.hostingProveedor}
                onChange={(e) => updateField('hostingProveedor', e.target.value)}
                placeholder="Ej. Webhosting.cl, HostGator, Ecohosting, cPanel..."
                className="mt-1"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-ink block text-xs font-bold">
                Casillas Corporativas a Crear (puedes sumar paulina@ o giordan@ si desean)
              </label>
              <Input
                value={form.correosConfirmados}
                onChange={(e) => updateField('correosConfirmados', e.target.value)}
                className="mt-1 font-mono"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-ink block text-xs font-bold">
                ¿A qué correos reenviar copia automática de consultas/ventas entrantes?
              </label>
              <Input
                value={form.reenvioCorreos}
                onChange={(e) => updateField('reenvioCorreos', e.target.value)}
                className="mt-1 font-mono"
              />
            </div>
          </div>
          <p className="text-ink-muted mt-3 text-xs">
            Nota de seguridad: No escribas contraseñas de NIC.cl ni cPanel en este formulario; las
            coordinaremos por canal directo o delegación técnica en NIC.cl.
          </p>
        </Card>

        {/* Bloque 4: Operación de Ventas, Despacho y Pagos */}
        <Card className="p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <div className="bg-primary/10 text-primary rounded-lg p-2">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-primary text-xs font-bold tracking-wider uppercase">Paso 4 de 7</p>
              <h2 className="font-display text-ink text-xl font-extrabold">
                WhatsApp de Mesón, Reglas de Despacho y Pagos
              </h2>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-ink block text-xs font-bold">
                WhatsApp Comercial Oficial (recibirá pedidos y consultas de medicamentos)
              </label>
              <Input
                value={form.whatsappVentas}
                onChange={(e) => updateField('whatsappVentas', e.target.value)}
                placeholder="+56 9 XXXX XXXX"
                className="mt-1 font-mono"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">
                ¿Quién atenderá los mensajes del mesón?
              </label>
              <Input
                value={form.responsableWhatsapp}
                onChange={(e) => updateField('responsableWhatsapp', e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">
                Condición de Retiro en Farmacia Física
              </label>
              <Input
                value={form.retiroLocalTiempo}
                onChange={(e) => updateField('retiroLocalTiempo', e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">
                Comunas con Despacho Propio / Local
              </label>
              <Input
                value={form.comunasDespacho}
                onChange={(e) => updateField('comunasDespacho', e.target.value)}
                placeholder="Ej. Toda la RM urbana / Comunas aledañas"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">
                Valor de Despacho Estándar (CLP)
              </label>
              <Input
                value={form.tarifaDespacho}
                onChange={(e) => updateField('tarifaDespacho', e.target.value)}
                placeholder="Ej. $3.500 en la comuna / $4.990 RM"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">
                Umbral de Envío Gratis (o escribir &ldquo;No aplica&rdquo;)
              </label>
              <Input
                value={form.envioGratisDesde}
                onChange={(e) => updateField('envioGratisDesde', e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">Despacho a Regiones</label>
              <Input
                value={form.despachoRegiones}
                onChange={(e) => updateField('despachoRegiones', e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">
                Estado de Transbank para Webpay Plus (Mes 2)
              </label>
              <Input
                value={form.estadoTransbank}
                onChange={(e) => updateField('estadoTransbank', e.target.value)}
                className="mt-1"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-ink block text-xs font-bold">
                Banco y Tipo de Cuenta Empresa (para pagos por transferencia en Etapa 1)
              </label>
              <Input
                value={form.datosTransferencia}
                onChange={(e) => updateField('datosTransferencia', e.target.value)}
                placeholder="Ej. Banco de Chile · Cuenta Corriente · RUT Empresa · ventas@farmaciasvertical.cl"
                className="mt-1"
              />
            </div>
          </div>
        </Card>

        {/* Bloque 5: Catálogo 50 Productos y GOLAN */}
        <Card className="p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <div className="bg-primary/10 text-primary rounded-lg p-2">
              <PackageCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-primary text-xs font-bold tracking-wider uppercase">Paso 5 de 7</p>
              <h2 className="font-display text-ink text-xl font-extrabold">
                Catálogo Inicial (50 Productos Libres) y Sistema ERP GOLAN
              </h2>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="text-ink block text-xs font-bold">
                Categorías Prioritarias para Salir Vendiendo en Etapa 1
              </label>
              <Input
                value={form.categoriasPrioritarias}
                onChange={(e) => updateField('categoriasPrioritarias', e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">
                ¿Cómo armaremos los primeros 50 productos y precios?
              </label>
              <Input
                value={form.origenFotosCatalogo}
                onChange={(e) => updateField('origenFotosCatalogo', e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">
                Contacto técnico / ejecutivo en GOLAN (para enlace de Mes 2)
              </label>
              <Input
                value={form.contactoGolan}
                onChange={(e) => updateField('contactoGolan', e.target.value)}
                placeholder="Nombre o correo soporte GOLAN (opcional hoy)"
                className="mt-1"
              />
            </div>
          </div>
        </Card>

        {/* Bloque 6: Regulatorio SEREMI / ISP */}
        <Card className="p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <div className="bg-isp/10 text-isp rounded-lg p-2">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-isp text-xs font-bold tracking-wider uppercase">Paso 6 de 7</p>
              <h2 className="font-display text-ink text-xl font-extrabold">
                Respaldo Sanitario SEREMI / ISP (Preparación Fase 2 Medicamentos)
              </h2>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-ink block text-xs font-bold">
                Nombre Completo Químico Farmacéutico Director Técnico
              </label>
              <Input
                value={form.nombreQf}
                onChange={(e) => updateField('nombreQf', e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">
                RUT o N° Registro Profesional del Director Técnico
              </label>
              <Input
                value={form.rutRegistroQf}
                onChange={(e) => updateField('rutRegistroQf', e.target.value)}
                placeholder="Ej. 15.XXX.XXX-X / Reg. Superintendencia Salud"
                className="mt-1 font-mono"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">
                N° y Fecha Resolución Sanitaria Local Físico (SEREMI)
              </label>
              <Input
                value={form.resolucionSanitaria}
                onChange={(e) => updateField('resolucionSanitaria', e.target.value)}
                placeholder="Res. Exenta N° XXXX del DD/MM/AAAA"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">
                Estado del trámite de expendio electrónico ante el ISP
              </label>
              <Input
                value={form.estadoTramiteIsp}
                onChange={(e) => updateField('estadoTramiteIsp', e.target.value)}
                className="mt-1"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-ink block text-xs font-bold">
                Correo oficial para recibir avisos del Libro de Reclamos y Consultas QF
              </label>
              <Input
                value={form.correoLibroReclamos}
                onChange={(e) => updateField('correoLibroReclamos', e.target.value)}
                className="mt-1 font-mono"
              />
            </div>
          </div>
        </Card>

        {/* Bloque 7: Redes y Observaciones */}
        <Card className="p-6 sm:p-8">
          <p className="text-primary text-xs font-bold tracking-wider uppercase">Paso 7 de 7</p>
          <h2 className="font-display text-ink mt-1 text-xl font-extrabold">
            Redes Sociales y Prioridades de Lanzamiento
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-ink block text-xs font-bold">Instagram de la Farmacia</label>
              <Input
                value={form.instagramUrl}
                onChange={(e) => updateField('instagramUrl', e.target.value)}
                placeholder="@farmaciasvertical"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-ink block text-xs font-bold">
                Otras redes (Facebook / TikTok / LinkedIn)
              </label>
              <Input
                value={form.otrasRedes}
                onChange={(e) => updateField('otrasRedes', e.target.value)}
                placeholder="Opcional"
                className="mt-1"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-ink block text-xs font-bold">
                Prioridades especiales, convenios locales o comentarios de Paulina y Giordan
              </label>
              <textarea
                rows={4}
                value={form.notasPrioridades}
                onChange={(e) => updateField('notasPrioridades', e.target.value)}
                placeholder="Escribe aquí cualquier detalle clave sobre promociones iniciales, productos estrella de mesón o dudas operativas..."
                className="border-border bg-surface text-ink placeholder:text-ink-muted focus-visible:outline-primary mt-1 w-full rounded-[var(--radius-control)] border p-3 text-sm focus-visible:outline-2"
              />
            </div>
          </div>

          {/* Panel de Envío en 1 Clic */}
          <div className="border-primary/30 bg-primary/5 mt-6 rounded-xl border p-5 print:hidden">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-display text-ink text-base font-extrabold">
                  ¿Listo para enviar las respuestas?
                </h3>
                <p className="text-ink-muted mt-0.5 text-xs">
                  Envía este resumen directamente por WhatsApp o correo a Cristián Díaz (con copia a
                  Paulina y Giordan).
                </p>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="text-ink-muted hover:text-ink inline-flex items-center gap-1 self-start text-xs font-semibold sm:self-auto"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restablecer campos
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <Button type="button" variant="primary" size="lg" onClick={handleSendWhatsApp}>
                <MessageCircle className="h-5 w-5" />
                Enviar Respuestas por WhatsApp
              </Button>
              <Button type="button" variant="secondary" size="lg" onClick={handleSendEmail}>
                <Mail className="h-5 w-5" />
                Enviar por Correo (con CC al equipo)
              </Button>
              <Button type="button" variant="outline" size="lg" onClick={handleCopySummary}>
                {copied ? (
                  <>
                    <Check className="text-primary h-5 w-5" />
                    ¡Resumen Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="h-5 w-5" />
                    Copiar Resumen
                  </>
                )}
              </Button>
            </div>
          </div>
        </Card>

        {/* Tarjeta de Presentación Ejecutiva — Cristián Díaz */}
        <footer className="border-border bg-surface overflow-hidden rounded-[var(--radius-card)] border shadow-[var(--shadow-card)] print:break-inside-avoid print:shadow-none">
          <div className="from-ink via-primary to-brand-cyan h-2 w-full bg-gradient-to-r" />
          <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
            <div className="space-y-6 lg:col-span-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="ring-primary/15 relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl border-2 border-white shadow-md ring-4 sm:h-32 sm:w-32">
                  <Image
                    src="/profile/cristian-diaz.png"
                    alt="Cristián Díaz — MarketingCloud Chile"
                    fill
                    priority
                    unoptimized
                    sizes="128px"
                    className="object-cover"
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="bg-primary/10 text-primary inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold tracking-wider uppercase">
                    Consultor Asignado · Kickoff e Implementación
                  </span>
                  <h2 className="font-display text-ink text-3xl font-extrabold tracking-tight sm:text-4xl">
                    Cristián Díaz
                  </h2>
                  <p className="font-display text-primary text-lg font-bold sm:text-xl">
                    MarketingCloud Chile
                  </p>
                  <p className="text-ink-muted text-sm font-medium sm:text-base">
                    Consultoría Tecnológica, Marketing Digital e Inteligencia Artificial
                  </p>
                </div>
              </div>

              <div className="border-border bg-surface-muted/40 grid gap-3 rounded-xl border p-4 sm:grid-cols-2 sm:p-5">
                <a
                  href="tel:+56949438288"
                  className="hover:bg-surface flex items-center gap-3 rounded-lg p-1.5 transition-colors"
                >
                  <div className="bg-primary/15 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-ink-muted text-[11px] font-bold tracking-wider uppercase">
                      WhatsApp &amp; Teléfono Directo
                    </p>
                    <p className="text-ink font-mono text-lg font-extrabold sm:text-xl">
                      +56 9 4943 8288
                    </p>
                  </div>
                </a>

                <a
                  href="https://marketingcloud.cl"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:bg-surface flex items-center gap-3 rounded-lg p-1.5 transition-colors"
                >
                  <div className="bg-primary/15 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
                    <Globe className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-ink-muted text-[11px] font-bold tracking-wider uppercase">
                      Sitio Web Oficial
                    </p>
                    <p className="font-display text-primary inline-flex items-center gap-1 text-lg font-extrabold hover:underline sm:text-xl">
                      www.marketingcloud.cl
                      <ExternalLink className="h-4 w-4" />
                    </p>
                  </div>
                </a>

                <a
                  href="mailto:cristian@tecnovoa.cl"
                  className="hover:bg-surface flex items-center gap-3 rounded-lg p-1.5 transition-colors"
                >
                  <div className="bg-surface text-ink flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-ink-muted text-[11px] font-bold tracking-wider uppercase">
                      Correo Corporativo
                    </p>
                    <p className="text-ink text-base font-bold sm:text-lg">cristian@tecnovoa.cl</p>
                  </div>
                </a>

                <div className="flex items-center gap-3 rounded-lg p-1.5">
                  <div className="bg-surface text-ink flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-ink-muted text-[11px] font-bold tracking-wider uppercase">
                      Ubicación
                    </p>
                    <p className="text-ink text-base font-bold sm:text-lg">Santiago, Chile</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 print:hidden">
                <a href="/api/vcard" className={buttonVariants({ variant: 'outline', size: 'md' })}>
                  <UserPlus className="text-primary h-4 w-4" />
                  Guardar Contacto (.vcf)
                </a>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center lg:col-span-4">
              <div className="border-border w-full max-w-[230px] rounded-2xl border-2 bg-white p-5 text-center shadow-sm">
                <div className="text-primary mx-auto flex items-center justify-center gap-1.5 text-xs font-extrabold tracking-wider uppercase">
                  <QrCode className="h-4 w-4" />
                  Contacto Directo
                </div>
                <div className="relative mx-auto mt-3 h-40 w-40">
                  <Image
                    src="/profile/qr-cristian-diaz.svg"
                    alt="Código QR para guardar el contacto de Cristián Díaz"
                    fill
                    priority
                    unoptimized
                    sizes="160px"
                    className="object-contain"
                  />
                </div>
                <p className="font-display text-ink mt-2 text-xs font-extrabold">
                  Escanea para guardar contacto
                </p>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
