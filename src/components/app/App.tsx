'use client';

import { type Retomar } from '@/domain/retomar';
import { fijarPantalla } from '@/components/medicion/SeguimientoUso';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ROUTE_MODULES } from '@/content/route';
import { ONBOARDING_QUESTIONS, TOUR_STEPS } from '@/content/onboarding';
import { diagnose, type Target } from '@/domain/diagnosis';
import { DEFAULT_FOOD_COST_TARGET } from '@/domain/costing';
import { projectProgress, taskKey } from '@/domain/progress';
import { accentInk } from '@/domain/projectState';
import type { Dish, Subrecipe } from '@/domain/types';
import { detectPlatform, type PlatformInfo } from '@/lib/device';
import { useStore } from '@/state/store';
import { RADIUS, Sheet, text } from '@/components/ui';
import { Onboarding } from './screens/Onboarding';
import { Diagnostic } from './screens/Diagnostic';
import { sePuedeGuardarOtro } from '@/domain/access';
import { SoloLectura } from './SoloLectura';
import { OfflineGate, Paywall, ValidandoAcceso } from './screens/Gates';
import { Tour } from './screens/Tour';
import { RecorridoGuiado, RECORRIDO_VISTO, PRIMERA_LECCION, llaveDeRecorrido } from './RecorridoGuiado';
import { diaLocal } from '@/domain/logros';
import { Celebration, type CelebrationState } from './ruta/Celebration';
import { OfertaLeccion } from './ruta/OfertaLeccion';
import { tocaOferta } from '@/domain/ofertaLeccion';
import { InstallSheet, shouldShowInstallSheet } from './screens/InstallSheet';
import { BienvenidaWhatsapp } from './screens/BienvenidaWhatsapp';
import { telefonoDeMarcador } from '@/lib/cuentaWhatsapp';
import { LAUNCH } from '@/content/landing';

/** Las preguntas del diagnóstico salen hasta que la persona lleva estas lecciones hechas. */
const LECCIONES_PARA_DIAGNOSTICO = 5;
import { Ruta } from './tabs/Ruta';
import { Inicio } from './tabs/Inicio';
import { MiPlan } from './inicio/MiPlan';
import { Costeador, type CostView } from './tabs/Costeador';
import { Numeros, type NumbersView } from './tabs/Numeros';
import { Mas, type SubScreen } from './tabs/Mas';
import { Cursos } from './tabs/Cursos';
import { Icono } from './Icono';
import { FORMATO_INICIAL_KEY } from '@/components/cuenta/Cuenta';
import { instalarMusica } from '@/lib/musica';
import { DishEditor } from './costeador/DishEditor';
import { SubrecipeEditor } from './costeador/SubrecipeEditor';
import { EVENTOS, espejo, medir } from '@/content/medicion';
import { calculoPropio } from '@/domain/primerCalculo';
import { cierreDePrueba } from '@/domain/access';
import { CierreDePrueba } from './screens/CierreDePrueba';

type Screen = 'onboarding' | 'result' | 'app' | 'dish' | 'subedit' | 'paywall';
export type Tab = 'inicio' | 'ruta' | 'cursos' | 'costeador' | 'numeros' | 'mas';

/**
 * La barra de abajo de la variante 3: la app se centra en la ruta y los
 * cursos; las calculadoras viven en Mis números (Cuentas claras y Pon precio a tus platillos).
 */
const TABS: Array<{ id: Tab; label: string; ico: string; tambien?: Tab[]; herramienta?: boolean }> = [
  { id: 'inicio', label: 'Inicio', ico: 'ruta' },
  // Las tres herramientas de MiRestauranteListo: van destacadas, cada una con su color.
  { id: 'ruta', label: 'Mi ruta', ico: 'mapa', herramienta: true },
  { id: 'cursos', label: 'Certificaciones', ico: 'cursos', herramienta: true },
  { id: 'numeros', label: 'Mis números', ico: 'herramientas', tambien: ['costeador'], herramienta: true },
  { id: 'mas', label: 'Mi cuenta', ico: 'cuenta' },
];

const FAB_ACTIONS = [
  { id: 'platillo', label: 'Nuevo platillo', hint: 'Costea un platillo desde cero' },
  { id: 'gasto', label: 'Nuevo gasto de apertura', hint: 'Un concepto más en tu presupuesto' },
  { id: 'tarea', label: 'Nueva tarea pendiente', hint: 'Agrégala a un módulo de tu ruta' },
  { id: 'proveedor', label: 'Nuevo proveedor', hint: 'Quién te surte y en qué condiciones' },
  { id: 'nota', label: 'Nueva nota', hint: 'Lo que no quieres olvidar' },
] as const;

export function App() {
  const {
    state,
    patch,
    update,
    replace,
    entitlement,
    level,
    accessReady,
    recortado,
    olvidarRecorte,
    can,
    online,
    refreshEntitlement,
    claim,
    activate,
    toast,
    flash,
    deviceId,
    user,
    authReady,
    register,
    login,
    logout,
  } = useStore();

  // La app arranca en el tablero: si no hay sesión, el efecto de arriba se
  // lleva al usuario a /cuenta antes de que se pinte nada.
  const [screen, setScreen] = useState<Screen>('app');
  const [tab, setTab] = useState<Tab>('inicio');
  /** En Inicio, el Plan de apertura abierto a pantalla completa. */
  const [verPlan, setVerPlan] = useState(false);
  const [obStep, setObStep] = useState(0);
  // null = Mi Ruta enseña sus tres etapas; con id, el módulo abierto.
  const [moduleId, setModuleId] = useState<string | null>(null);
  const [openTaskKey, setOpenTaskKey] = useState<string | null>(null);
  const [costView, setCostView] = useState<CostView>('platillos');
  const [celebration, setCelebration] = useState<CelebrationState | null>(null);
  /** La oferta después del festejo, con lo que iba a hacer al tocar el botón. */
  const [ofertaAbierta, setOfertaAbierta] = useState<{ seguir: () => void } | null>(null);
  const [recorrido, setRecorrido] = useState(false);
  /** Entró con el botón de WhatsApp (`/entrar/<token>` → `/app?wa=…`): su bienvenida va antes que todo. */
  const [bienvenidaWa, setBienvenidaWa] = useState(false);
  const [irDesdeWa, setIrDesdeWa] = useState<'presupuesto' | null>(null);
  /** Llegó por el botón de WhatsApp en esta carga: no se le encima el cierre de la prueba. */
  const vinoDeWa = useRef(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (!params.has('wa')) return;
    vinoDeWa.current = true;
    setBienvenidaWa(true);
    // El seguimiento «Calcular inversión» manda directo a su presupuesto.
    if (params.get('ir') === 'presupuesto') setIrDesdeWa('presupuesto');
    params.delete('wa');
    params.delete('ir');
    const q = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${q ? `?${q}` : ''}${window.location.hash}`);
  }, []);
  /** Dónde se quedó, según el servidor. `undefined` mientras contesta; `null` si es nuevo. */
  const [retomar, setRetomar] = useState<Retomar | null | undefined>(undefined);
  useEffect(() => {
    if (!user) return;
    let vivo = true;
    // Con red lenta no se le deja esperando: a los 4 s sigue como si fuera nuevo.
    const tope = window.setTimeout(() => vivo && setRetomar((r) => (r === undefined ? null : r)), 4000);
    fetch('/api/retomar')
      .then((r) => r.json())
      .then((b: { retomar?: Retomar | null }) => vivo && setRetomar((r) => (r === undefined ? b.retomar ?? null : r)))
      .catch(() => vivo && setRetomar((r) => (r === undefined ? null : r)));
    return () => {
      vivo = false;
      window.clearTimeout(tope);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);
  /** La lección donde sigue al volver, con el punto del video. */
  const [reanudar, setReanudar] = useState<{ key: string; segundo: number; visto: boolean } | null>(null);
  useEffect(() => {
    if (reanudar && openTaskKey !== reanudar.key) setReanudar(null);
  }, [openTaskKey, reanudar]);
  /** La lección cuyo video arranca solo al terminar el recorrido. */
  const [reproducir, setReproducir] = useState<string | null>(null);
  // Sólo la primera vez que se abre: al salir de esa lección ya no arranca sola.
  useEffect(() => {
    if (reproducir && openTaskKey !== reproducir) setReproducir(null);
  }, [openTaskKey, reproducir]);
  /** La hoja de instalación: sale sola cuando ya lleva 3 lecciones; «Ahora no» la cierra. */
  const [instalarAbierta, setInstalarAbierta] = useState(true);
  /** Desde «Mi cuenta» se puede abrir a mano, lleve las lecciones que lleve. */
  const [instalarForzada, setInstalarForzada] = useState(false);
  const [numbersView, setNumbersView] = useState<NumbersView>('home');
  const [subScreen, setSubScreen] = useState<SubScreen | null>(null);
  const [dishId, setDishId] = useState<string | null>(null);
  const [subrecipeId, setSubrecipeId] = useState<string | null>(null);
  const [fabOpen, setFabOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [tourStep, setTourStep] = useState<number | null>(null);
  const [platform, setPlatform] = useState<PlatformInfo>(() => detectPlatform());
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => setPlatform(detectPlatform());
    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  const leccionesHechas = Object.values(state.done).filter(Boolean).length;

  // Música ambiental: suena en toda la app y se calla sola con los videos.
  useEffect(() => instalarMusica(), []);

  /* ── Medición: lo que hace el alumno dentro de la app (píxel + bitácora del panel) ── */
  useEffect(() => {
    if (!authReady || !user || !accessReady) return;
    medir(EVENTOS.appAbierta, { nivel: entitlement?.level ?? '', lecciones: leccionesHechas }, { unaVez: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, user, accessReady]);
  useEffect(() => {
    if (!openTaskKey) return;
    medir(EVENTOS.leccionAbierta, { leccion: openTaskKey, modulo: moduleId ?? '' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openTaskKey]);
  useEffect(() => {
    if (moduleId && ROUTE_MODULES.find((m) => m.id === moduleId)?.course) medir(EVENTOS.certificacionAbierta, { curso: moduleId });
  }, [moduleId]);
  /* Activación: su primer resultado con sus datos. Una vez por cuenta (marca en este navegador). */
  const calculo = calculoPropio(state);
  useEffect(() => {
    if (!calculo || !user) return;
    const llave = `mrl.primerCalculo.${user.id}`;
    try {
      if (window.localStorage.getItem(llave)) return;
      window.localStorage.setItem(llave, calculo);
    } catch {
      return;
    }
    medir(EVENTOS.primerCalculoPropio, { tipo: calculo });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calculo, user?.id]);

  /* El último día de prueba: su pantalla de cierre, una vez al día. */
  const cierre = cierreDePrueba(entitlement?.level ?? 'bloqueado', entitlement?.trial ?? null);
  const [cierreAbierto, setCierreAbierto] = useState(false);
  useEffect(() => {
    if (cierre?.fase !== 'ultimo' || vinoDeWa.current || !user || screen !== 'app' || !accessReady || recorrido || bienvenidaWa) return;
    const llave = `mrl.cierre.${user.id}.${new Date().toISOString().slice(0, 10)}`;
    try {
      if (window.localStorage.getItem(llave)) return;
      window.localStorage.setItem(llave, '1');
    } catch {
      return;
    }
    setCierreAbierto(true);
    medir(EVENTOS.cierreDePruebaVisto, { conCalculo: !!calculo });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cierre?.fase, user?.id, screen, accessReady, recorrido, bienvenidaWa]);

  /* Qué pestaña abre: sólo a la bitácora del panel, no al píxel (sería ruido para Meta). */
  useEffect(() => {
    // Con una lección abierta no: la lección ya deja su propio evento. Al cerrarla sí, porque vuelve a la pestaña.
    if (!user || !accessReady || openTaskKey) return;
    const pantalla = screen === 'app' ? tab : screen === 'dish' || screen === 'subedit' ? 'platillo' : null;
    if (pantalla) espejo(EVENTOS.pantallaAbierta, { pantalla });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, screen, user?.id, accessReady, !openTaskKey]);

  /* En qué pantalla está, para medir cuánto se queda en cada una. */
  const viendo = !user
    ? ''
    : screen !== 'app'
      ? screen === 'dish' || screen === 'subedit' ? 'platillo' : screen
      : bienvenidaWa ? 'bienvenida' : recorrido ? 'recorrido' : openTaskKey ? `leccion:${openTaskKey}` : tab;
  useEffect(() => fijarPantalla(viendo), [viendo]);

  useEffect(() => {
    if (screen === 'paywall') medir(EVENTOS.pagoUnicoVisto, { nivel: entitlement?.level ?? '' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen]);
  // Videos de lección: el primer play y el final de cada uno.
  const leccionRef = useRef<string | null>(null);
  leccionRef.current = openTaskKey;
  useEffect(() => {
    const vistos = new Set<string>();
    const alPlay = (e: Event) => {
      if (!(e.target instanceof HTMLVideoElement)) return;
      const k = leccionRef.current ?? 'otro';
      if (vistos.has(`p:${k}`)) return;
      vistos.add(`p:${k}`);
      medir(EVENTOS.videoReproducido, { leccion: k });
    };
    const alFin = (e: Event) => {
      if (!(e.target instanceof HTMLVideoElement)) return;
      const k = leccionRef.current ?? 'otro';
      if (vistos.has(`f:${k}`)) return;
      vistos.add(`f:${k}`);
      medir(EVENTOS.videoTerminado, { leccion: k });
    };
    // En qué segundo lo dejó: si vuelve (aunque sea en otro navegador), sigue ahí.
    const anotarAvance = (v: HTMLVideoElement) => {
      if (v.ended || v.currentTime < 3 || !leccionRef.current) return;
      espejo(EVENTOS.videoAvance, { leccion: leccionRef.current, segundo: Math.round(v.currentTime) });
    };
    const alPausar = (e: Event) => {
      if (e.target instanceof HTMLVideoElement && !e.target.seeking) anotarAvance(e.target);
    };
    const alSalir = () => {
      const v = document.querySelector<HTMLVideoElement>('video.v3-lec-video');
      if (document.visibilityState === 'hidden' && v && !v.paused) anotarAvance(v);
    };
    document.addEventListener('pause', alPausar, true);
    document.addEventListener('visibilitychange', alSalir);
    const alInstalar = () => medir(EVENTOS.appInstalada, {}, { unaVez: true });
    document.addEventListener('play', alPlay, true);
    document.addEventListener('ended', alFin, true);
    window.addEventListener('appinstalled', alInstalar);
    return () => {
      document.removeEventListener('pause', alPausar, true);
      document.removeEventListener('visibilitychange', alSalir);
      document.removeEventListener('play', alPlay, true);
      document.removeEventListener('ended', alFin, true);
      window.removeEventListener('appinstalled', alInstalar);
    };
  }, []);

  /**
   * Al completar una tarea hay celebración: confeti, el salto de porcentaje y
   * el conteo del módulo. Se calcula con el avance de antes y el de después.
   */
  /** Al salir del festejo: si hoy le toca la oferta, primero la ve y luego sigue a donde iba. */
  const salirDelFestejo = (seguir: () => void) => {
    setCelebration(null);
    const llave = `mrl.oferta.${user?.id ?? ''}`;
    try {
      const toca = tocaOferta({
        level,
        trial: entitlement?.trial ?? null,
        hayOferta: !!entitlement?.listPrice,
        hechas: leccionesHechas,
        vistaEl: window.localStorage.getItem(llave),
        now: Date.now(),
      });
      if (toca) {
        // Se anota antes de abrirla: sin almacenamiento no hay tope diario y mejor no sale.
        window.localStorage.setItem(llave, diaLocal());
        medir(EVENTOS.ofertaVista, { hechas: leccionesHechas });
        setOfertaAbierta({ seguir });
        return;
      }
    } catch {
      /* sin almacenamiento, sigue derecho */
    }
    seguir();
  };

  const celebrateTask = (key: string) => {
    medir(EVENTOS.leccionTerminada, { leccion: key, hechas: leccionesHechas + 1 });
    const antes = projectProgress({
      modules: ROUTE_MODULES,
      done: state.done,
      skipped: state.skipped, formato: state.settings.formato,
      extraTasks: state.extraTasks,
    });
    const despues = projectProgress({
      modules: ROUTE_MODULES,
      done: { ...state.done, [key]: true },
      skipped: state.skipped, formato: state.settings.formato,
      extraTasks: state.extraTasks,
    });
    const modulo = despues.modules.find((m) => m.tasks.some((t) => t.key === key));
    const tarea = modulo?.tasks.find((t) => t.key === key);
    if (!modulo || !tarea) return;
    const completo = modulo.done >= modulo.total;
    // En una certificación, lo que sigue es la próxima lección del mismo curso.
    const sigCurso = modulo.course ? modulo.tasks.find((t) => !t.fueraDeFormato && t.key !== key && !state.done[t.key]) : undefined;
    const sig = modulo.course ? sigCurso : despues.nextTask;
    setCelebration({
      curso: modulo.course,
      task: tarea.title,
      from: antes.pct,
      to: despues.pct,
      moduleDone: completo,
      sub: completo
        ? `Terminaste el módulo ${modulo.name} completo`
        : `${modulo.done} de ${modulo.total} en ${modulo.name}`,
      moduleId: modulo.id,
      // El anuncio promete «calcula cuánto necesitas para abrir»: al terminar la primera, se le lleva a su número.
      calcular: key === PRIMERA_LECCION.key && !calculo,
      siguiente: sig ? { key: sig.key, moduleId: sig.moduleId, title: sig.title } : undefined,
    });
  };

  // El formato que eligió al crear su cuenta pasa al proyecto ya cargado. La
  // llave se borra hasta ver el formato guardado: si la carga del servidor
  // llega después y lo pisa, se vuelve a aplicar.
  useEffect(() => {
    if (!accessReady) return;
    try {
      const elegido = localStorage.getItem(FORMATO_INICIAL_KEY);
      if (!elegido) return;
      if (state.settings.formato) localStorage.removeItem(FORMATO_INICIAL_KEY);
      else update((s) => ({ ...s, settings: { ...s.settings, formato: elegido } }));
    } catch {
      /* sin almacenamiento, se elige en la Lección 1 */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessReady, state.settings.formato]);

  // Identidad de MiRestauranteListo dentro de la app: siempre el naranja de marca
  // (ya no se elige color), letras y botones como el panel del Club (ver globals.css).
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--accent', '#ffc642');
    root.style.setProperty('--on-accent', accentInk('#ffc642'));
    root.removeAttribute('data-accent');
    root.setAttribute('data-identidad', 'mrl');
    root.setAttribute('data-theme', state.settings.dark ? 'dark' : 'light');
    return () => root.removeAttribute('data-identidad');
  }, [state.settings.dark]);

  // Al volver del checkout, la app reclama la licencia sola: cada 2.5 s hasta ~100 s.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!new URLSearchParams(window.location.search).has('pago')) return;
    let tries = 0;
    const id = setInterval(async () => {
      tries += 1;
      const ok = await claim();
      if (ok || tries >= 40) {
        clearInterval(id);
        if (ok) flash('Pago confirmado · acceso de por vida');
      }
    }, 2500);
    return () => clearInterval(id);
  }, [claim, flash]);

  /**
   * Sin sesión no hay app: se manda a `/cuenta`, que es donde vive el acceso
   * desde la entrega v2. Antes el formulario era una pantalla interna, y salir
   * de él con el botón de atrás metía al usuario a la sesión anterior.
   *
   * `?entrar` y `?crear` siguen funcionando —la landing los usa— pero ahora
   * llevan a la página de acceso en lugar de a una pantalla de la app.
   */
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const quiere = params.has('crear') ? 'signup' : params.has('entrar') ? 'login' : null;
    if (quiere) {
      window.location.href = `/cuenta#${quiere}`;
      return;
    }
    if (authReady && !user) window.location.href = '/cuenta#login';
  }, [authReady, user]);

  /**
   * El diagnóstico (las preguntas de su negocio) ya NO va al entrar: enfriaba
   * al cliente que llegó con ganas. Quien entra va directo al recorrido y a su
   * primera lección; las preguntas salen hasta que lleva
   * LECCIONES_PARA_DIAGNOSTICO lecciones hechas, una sola vez, entre lecciones.
   */
  const diagnosticoPedido = useRef(false);
  useEffect(() => {
    if (diagnosticoPedido.current || !authReady || !user || !accessReady) return;
    if (screen !== 'app' || recorrido || openTaskKey) return;
    if (Object.keys(state.answers).length >= ONBOARDING_QUESTIONS.length) return;
    if (leccionesHechas < LECCIONES_PARA_DIAGNOSTICO) return;
    diagnosticoPedido.current = true;
    setObStep(0);
    setScreen('onboarding');
  }, [authReady, user, accessReady, screen, recorrido, openTaskKey, state.answers, leccionesHechas]);

  /*
    El servidor recorta lo que el nivel no deja guardar. Se avisa aquí, en la
    misma barra donde se confirma todo lo demás: fingir que guardó sería la
    peor forma de enterarse.
  */
  useEffect(() => {
    if (!recortado.length) return;
    const nombres: Record<string, string> = {
      platillos: 'los platillos de más',
      'sub-recetas': 'las sub-recetas de más',
      tareas: 'las tareas de los módulos cerrados',
      presupuesto: 'el presupuesto',
      'gastos-fijos': 'los gastos fijos',
      'punto-de-equilibrio': 'el punto de equilibrio',
      'prueba-de-estres': 'la prueba de estrés',
      'revision-de-realidad': 'la revisión de realidad',
      herramientas: 'las calculadoras',
      diagnostico: 'el diagnóstico',
    };
    const lista = recortado.map((r) => nombres[r] ?? r).join(', ');
    flash(`No se ${recortado.length > 1 || lista.startsWith('los ') || lista.startsWith('las ') ? 'guardaron' : 'guardó'} ${lista}: se abre con el pago único.`);
    olvidarRecorte();
  }, [recortado, flash, olvidarRecorte]);

  const diagnosis = useMemo(
    () => diagnose({ state, modules: ROUTE_MODULES, showFigures: can.muestraCifrasDeInversion, canEditFixed: can.alcances['numeros:fijos'] === 'abierto' }),
    [state, can.muestraCifrasDeInversion],
  );

  /*
    Un solo lugar decide qué está abierto. `level` lo resuelve el store: es el
    del servidor cuando la respuesta se entendió, y `bloqueado` en cualquier
    otro caso. `accessReady` distingue "todavía no contesta" de "contestó que
    no": mientras no contesta no se abre nada, pero tampoco se le enseña el
    muro de pago a quien quizá ya pagó.

    Al vencer la prueba la app **no** se cierra. Antes se reemplazaba todo por
    una pantalla de pago y las cuatro pestañas quedaban muertas: quien había
    capturado su presupuesto y sus platillos veía que su trabajo desapareció.
    Ahora cada pantalla se dibuja en sólo lectura y lo capturado sigue a la
    vista. Si se pierde el trabajo, se pierde la venta.
  */
  // El punto naranja de la campana: sólo con una recomendación de severidad alta.
  const hasAlerts = diagnosis.recommendations.some((r) => r.severity === 'alta');

  const scrollTop = () => scrollRef.current?.scrollTo({ top: 0 });

  /** Abre el recorrido guiado sobre Mi ruta, donde están los mundos que explica. */
  const abrirRecorrido = () => {
    setTab('ruta');
    setModuleId(null);
    setOpenTaskKey(null);
    setSubScreen(null);
    scrollTop();
    setRecorrido(true);
  };
  // La primera vez que se entra a la app, el recorrido sale solo.
  useEffect(() => {
    if (screen !== 'app' || !accessReady || recorrido || bienvenidaWa) return;
    let visto = true;
    try {
      // Por cuenta: una cuenta nueva en este mismo navegador también lo ve. La
      // marca vieja, sin cuenta, vale sólo si esta cuenta ya trae avance.
      visto =
        !!window.localStorage.getItem(llaveDeRecorrido(user?.id)) ||
        (!!window.localStorage.getItem(RECORRIDO_VISTO) && leccionesHechas > 0);
    } catch {
      visto = true;
    }
    if (visto || !authReady || retomar === undefined) return;
    // Ya lo vio en otro navegador: no se le repite.
    if (retomar?.recorrido) return marcarRecorridoVisto();
    abrirRecorrido();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, authReady, accessReady, bienvenidaWa, retomar]);

  const marcarRecorridoVisto = () => {
    try {
      window.localStorage.setItem(llaveDeRecorrido(user?.id), '1');
    } catch {
      /* sin almacenamiento, manda lo que diga el servidor */
    }
  };

  /*
    Vuelve con el botón de WhatsApp y ya había empezado: sin bienvenida ni
    recorrido, directo a donde se quedó. Si vio el video, a su tarea; si lo dejó
    a medias, a ese segundo; si ya terminó esa lección, a la que sigue.
  */
  const yaEmpezo = !!retomar?.recorrido || !!retomar?.leccion;
  useEffect(() => {
    if (!bienvenidaWa || !authReady || !accessReady || !user || !retomar || !yaEmpezo) return;
    marcarRecorridoVisto();
    setBienvenidaWa(false);
    if (irDesdeWa) {
      go({ tab: 'numeros', view: irDesdeWa });
      setIrDesdeWa(null);
      return;
    }
    const key = retomar.leccion;
    const modulo = key && !state.done[key] ? ROUTE_MODULES.find((m) => m.tasks.some((_, i) => taskKey(m.id, i) === key)) : undefined;
    if (key && modulo) {
      setReanudar({ key, segundo: retomar.segundo, visto: retomar.videoVisto });
      if (!retomar.videoVisto) setReproducir(key);
      go({ tab: 'ruta', module: modulo.id, task: key });
      flash('¡Qué bueno que volviste! Seguimos donde te quedaste.');
      return;
    }
    const sig = projectProgress({
      modules: ROUTE_MODULES,
      done: state.done,
      skipped: state.skipped,
      formato: state.settings.formato,
      extraTasks: state.extraTasks,
    }).nextTask;
    if (sig) go({ tab: 'ruta', module: sig.moduleId, task: sig.key });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bienvenidaWa, authReady, accessReady, user?.id, retomar]);

  /** «Empezar mi 1.ª lección»: si es nuevo sale el recorrido (que termina en la lección 1); si no, su siguiente lección. */
  const empezarDesdeWhatsapp = () => {
    setBienvenidaWa(false);
    if (irDesdeWa) {
      // Viene a hacer su cuenta: no se le encima el recorrido (lo puede ver luego desde Más).
      try {
        window.localStorage.setItem(llaveDeRecorrido(user?.id), '1');
      } catch {
        /* sin almacenamiento, el recorrido saldrá; no pasa nada */
      }
      go({ tab: 'numeros', view: irDesdeWa });
      setIrDesdeWa(null);
      return;
    }
    let visto = true;
    try {
      visto = !!window.localStorage.getItem(llaveDeRecorrido(user?.id));
    } catch {
      visto = true;
    }
    if (!visto) return;
    const sig = projectProgress({
      modules: ROUTE_MODULES,
      done: state.done,
      skipped: state.skipped,
      formato: state.settings.formato,
      extraTasks: state.extraTasks,
    }).nextTask;
    if (sig) go({ tab: 'ruta', module: sig.moduleId, task: sig.key });
  };
  /** Los cursos (certificaciones) viven en su propia pestaña, aparte de Mi ruta. */
  const esCurso = (id: string | null | undefined) => !!id && !!ROUTE_MODULES.find((m) => m.id === id)?.course;

  const go = (target: Target) => {
    setScreen('app');
    setTab(target.tab === 'ruta' && esCurso(target.module) ? 'cursos' : target.tab);
    setVerPlan(false);
    setFabOpen(false);
    setSubScreen(null);
    setFormOpen(false);
    if (target.module) setModuleId(target.module);
    setOpenTaskKey(target.task ?? null);
    if (target.tab === 'numeros') setNumbersView((target.view as NumbersView) ?? 'home');
    if (target.tab === 'costeador') setCostView((target.view as CostView) ?? 'platillos');
    if (target.tab === 'mas' && target.view) setSubScreen(target.view as SubScreen);
    scrollTop();
  };

  const newDish = (): string => {
    const id = `d${Date.now()}`;
    const dish: Dish = {
      id,
      name: 'Platillo nuevo',
      price: 0,
      ingredients: [],
      portions: 1,
      extrasPct: 3,
      priceIncludesTax: true,
      deliveryCommission: 28,
      section: 'Fuertes',
      popularity: 'media',
    };
    update((s) => ({ ...s, dishes: [...s.dishes, dish] }));
    return id;
  };

  const openDish = (id?: string) => {
    if (!id && !sePuedeGuardarOtro(level, 'platillos', state.dishes.length)) {
      setScreen('paywall');
      return;
    }
    setDishId(id ?? newDish());
    setScreen('dish');
    setFabOpen(false);
    scrollTop();
  };

  const openSubrecipe = (id?: string) => {
    let target = id;
    if (!target && !sePuedeGuardarOtro(level, 'subrecetas', state.subrecipes.length)) {
      setScreen('paywall');
      return;
    }
    if (!target) {
      target = `sr${Date.now()}`;
      const sub: Subrecipe = { id: target, name: 'Sub-receta nueva', yieldQty: 1000, unit: 'ml', ingredients: [] };
      update((s) => ({ ...s, subrecipes: [...s.subrecipes, sub] }));
    }
    setSubrecipeId(target);
    setScreen('subedit');
    setFabOpen(false);
    scrollTop();
  };

  const runFabAction = (id: (typeof FAB_ACTIONS)[number]['id']) => {
    setFabOpen(false);
    setFormOpen(true);
    switch (id) {
      case 'platillo':
        openDish();
        break;
      case 'gasto':
        go({ tab: 'numeros', view: 'presupuesto' });
        break;
      case 'tarea':
        go({ tab: 'ruta' });
        break;
      case 'proveedor':
        go({ tab: 'mas', view: 'proveedores' });
        break;
      case 'nota':
        go({ tab: 'mas', view: 'notas' });
        break;
    }
  };

  const dish = state.dishes.find((d) => d.id === dishId);
  const subrecipe = state.subrecipes.find((s) => s.id === subrecipeId);

  const body = (() => {
    if (screen === 'onboarding') {
      return (
        <Onboarding
          step={obStep}
          answers={state.answers}
          formato={state.settings.formato || undefined}
          onFormato={(formato) => update((s) => ({ ...s, settings: { ...s.settings, formato } }))}
          onAnswer={(id, option) =>
            update((s) => ({
              ...s,
              answers: { ...s.answers, [id]: option },
              project: id === 'giro' ? { ...s.project, giro: option } : s.project,
            }))
          }
          saludo={leccionesHechas >= LECCIONES_PARA_DIAGNOSTICO ? `¡Ya llevas ${leccionesHechas} lecciones!` : undefined}
          onBack={() => {
            // En el primer paso, atrás regresa a la app: las preguntas pueden esperar.
            if (obStep === 0) setScreen('app');
            else setObStep((n) => n - 1);
          }}
          onNext={() => {
            if (obStep === ONBOARDING_QUESTIONS.length - 1) {
              // Fin del diagnóstico. Se cuenta una sola vez por cuenta: el
              // diagnóstico se puede rehacer desde Más, y sin la bandera cada
              // repetición mandaría otro evento e inflaría la conversión.
              if (!state.settings.diagnosticoMedido) {
                medir(EVENTOS.diagnosticoCompletado);
                patch({ settings: { ...state.settings, diagnosticoMedido: true } });
              }
              setScreen('result');
            } else setObStep((n) => n + 1);
          }}
        />
      );
    }

    if (screen === 'result') {
      return (
        <Diagnostic
          diagnosis={diagnosis}
          giro={state.project.giro}
          hasTemplate={state.project.giro !== 'Otro'}
          onEnter={() => {
            setScreen('app');
            // El recorrido nuevo sale solo la primera vez (ver el efecto de RECORRIDO_VISTO).
            setTab('ruta');
          }}
          onLoadTemplate={() => {
            setScreen('app');
            setTab('mas');
            setSubScreen('plantilla');
          }}
        />
      );
    }

    if (screen === 'paywall') {
      return (
        <Paywall
          entitlement={entitlement}
          onClose={() => setScreen('app')}
          onClaim={claim}
          onCheckout={() => {
            // El cobro vive en `/pago`, con el Payment Element de Stripe. Al
            // volver, `?pago=1` dispara la activación automática.
            window.location.href = '/pago';
          }}
        />
      );
    }

    if (screen === 'dish' && dish) {
      return (
        <SoloLectura
          activo={can.alcances['costeador:platillos'] === 'solo-lectura'}
          level={level}
          onOpenPaywall={() => setScreen('paywall')}
        >
        <DishEditor
          dish={dish}
          state={state}
          onBack={() => {
            setScreen('app');
            setTab('costeador');
          }}
          onChange={(fn) => update((s) => ({ ...s, dishes: s.dishes.map((d) => (d.id === dish.id ? fn(d) : d)) }))}
          onDuplicate={() => {
            const copy: Dish = { ...structuredClone(dish), id: `d${Date.now()}`, name: `${dish.name} (copia)` };
            update((s) => ({ ...s, dishes: [...s.dishes, copy] }));
            setDishId(copy.id);
            flash('Platillo duplicado');
          }}
          onDelete={() => {
            update((s) => ({ ...s, dishes: s.dishes.filter((d) => d.id !== dish.id) }));
            setScreen('app');
            setTab('costeador');
            flash('Platillo eliminado');
          }}
          onPrint={() => window.open(`/print/ficha-tecnica?platillo=${dish.id}`, '_blank', 'noopener')}
          onFlash={flash}
        />
        </SoloLectura>
      );
    }

    if (screen === 'subedit' && subrecipe) {
      return (
        <SoloLectura
          activo={can.alcances['costeador:subrecetas'] === 'solo-lectura'}
          level={level}
          onOpenPaywall={() => setScreen('paywall')}
        >
        <SubrecipeEditor
          subrecipe={subrecipe}
          subrecipes={state.subrecipes}
          onBack={() => {
            setScreen('app');
            setTab('costeador');
            setCostView('subrecetas');
          }}
          onChange={(fn) =>
            update((s) => ({ ...s, subrecipes: s.subrecipes.map((x) => (x.id === subrecipe.id ? fn(x) : x)) }))
          }
          onDelete={() => {
            update((s) => ({ ...s, subrecipes: s.subrecipes.filter((x) => x.id !== subrecipe.id) }));
            setScreen('app');
            setTab('costeador');
            setCostView('subrecetas');
            flash('Sub-receta eliminada');
          }}
          onFlash={flash}
        />
        </SoloLectura>
      );
    }

    if (!accessReady && tab !== 'mas') return <ValidandoAcceso />;

    // Un curso abierto se pinta con la misma pantalla de módulo, pero dentro de Certificaciones.
    const vista: Tab | 'cursos-modulo' = tab === 'cursos' && esCurso(moduleId) ? 'cursos-modulo' : tab;
    switch (vista) {
      case 'inicio':
        if (verPlan) return <MiPlan state={state} level={level} onVolver={() => { setVerPlan(false); scrollTop(); }} />;
        return (
          <Inicio
            state={state}
            level={level}
            cierre={cierre}
            trial={entitlement?.trial ?? null}
            oferta={entitlement?.listPrice ? { price: entitlement.price, listPrice: entitlement.listPrice } : null}
            hasAlerts={hasAlerts}
            onGo={go}
            onOpenPlan={() => {
              setVerPlan(true);
              scrollTop();
            }}
            onOpenPaywall={() => setScreen('paywall')}
            onOpenAlerts={() => {
              setTab('mas');
              setSubScreen('alertas');
              scrollTop();
            }}
            onOpenProfile={() => {
              setTab('mas');
              setSubScreen('perfil');
              scrollTop();
            }}
          />
        );
      case 'ruta':
      case 'cursos-modulo':
        return (
          <Ruta
            state={state}
            level={level}
            moduleId={tab === 'ruta' && esCurso(moduleId) ? null : moduleId}
            openTaskKey={openTaskKey}
            formOpen={formOpen}
            enfocar={recorrido ? PRIMERA_LECCION.modulo : undefined}
            reproducir={reproducir}
            reanudar={reanudar}
            onSelectModule={(id) => {
              setModuleId(id);
              setOpenTaskKey(null);
              scrollTop();
            }}
            onToggleTask={(key) => {
              const marcando = !state.done[key];
              // Hecha sale de pendientes; desmarcada queda pendiente (naranja) en los mundos.
              update((s) => ({
                ...s,
                done: { ...s.done, [key]: !s.done[key] },
                settings: {
                  ...s.settings,
                  pendientes: marcando
                    ? s.settings.pendientes.filter((k) => k !== key)
                    : [...new Set([...s.settings.pendientes, key])],
                  // Un día con una lección terminada cuenta para la racha.
                  actividad: marcando ? [...new Set([...s.settings.actividad, diaLocal()])].slice(-90) : s.settings.actividad,
                },
              }));
              if (marcando) celebrateTask(key);
            }}
            onAnswer={(key, texto) =>
              update((s) => {
                const respuestas = { ...s.respuestas };
                if (texto.trim()) respuestas[key] = texto;
                else delete respuestas[key];
                return { ...s, respuestas };
              })
            }
            onSkipModule={(id, reason) => {
              update((s) => ({ ...s, skipped: { ...s.skipped, [id]: reason } }));
              flash('Módulo omitido');
            }}
            onRestoreModule={(id) =>
              update((s) => {
                const skipped = { ...s.skipped };
                delete skipped[id];
                return { ...s, skipped };
              })
            }
            onAddTask={(module, title, hint) =>
              update((s) => ({
                ...s,
                extraTasks: [...s.extraTasks, { id: `${Date.now()}`, moduleId: module, title, hint }],
              }))
            }
            onDeleteTask={(id) =>
              update((s) => ({ ...s, extraTasks: s.extraTasks.filter((x) => x.id !== id) }))
            }
            onOpenTask={(key) => {
              setOpenTaskKey(key);
              scrollTop();
            }}
            onOpenProject={() => {
              setTab('mas');
              setSubScreen('proyecto');
              scrollTop();
            }}
            onOpenProfile={() => {
              setTab('mas');
              setSubScreen('perfil');
              scrollTop();
            }}
            onOpenAlerts={() => {
              setTab('mas');
              setSubScreen('alertas');
              scrollTop();
            }}
            hasAlerts={hasAlerts}
            precio={entitlement?.price ?? null}
            precioNormal={entitlement?.listPrice ?? null}
            onOpenPaywall={() => setScreen('paywall')}
            onOpenOverview={() => {
              setTab('mas');
              setSubScreen('mapa');
            }}
            onOpenTool={(tool) => {
              setTab('mas');
              setSubScreen(tool);
            }}
            onOpenNumeros={(view) => go({ tab: 'numeros', view })}
            onFormato={(formato) => update((s) => ({ ...s, settings: { ...s.settings, formato } }))}
            onRecorrido={abrirRecorrido}
            onDejarPendiente={(key) =>
              update((s) => ({
                ...s,
                settings: { ...s.settings, pendientes: [...new Set([...s.settings.pendientes, key])] },
              }))
            }
            onCertificar={(id, cert) => {
              medir(EVENTOS.certificadoObtenido, { curso: id });
              update((s) => ({ ...s, certificados: { ...s.certificados, [id]: cert } }));
            }}
          />
        );

      case 'cursos':
        return (
          <Cursos
            state={state}
            level={level}
            hasAlerts={hasAlerts}
            onOpenAlerts={() => {
              setTab('mas');
              setSubScreen('alertas');
              scrollTop();
            }}
            onOpenProfile={() => {
              setTab('mas');
              setSubScreen('perfil');
              scrollTop();
            }}
            onSelect={(id) => {
              setTab('cursos');
              setModuleId(id);
              setOpenTaskKey(null);
              scrollTop();
            }}
          />
        );

      case 'costeador':
        return (
          <Costeador
            state={state}
            view={costView}
            level={level}
            can={can}
            onChangeView={setCostView}
            onOpenDish={openDish}
            onNewDish={() => openDish()}
            onOpenSubrecipe={openSubrecipe}
            onNewSubrecipe={() => openSubrecipe()}
            onVolver={() => {
              setTab('numeros');
              setNumbersView('home');
              scrollTop();
            }}
            onOpenPaywall={() => setScreen('paywall')}
            onOpenProfile={() => {
              setTab('mas');
              setSubScreen('perfil');
              scrollTop();
            }}
            onOpenAlerts={() => {
              setTab('mas');
              setSubScreen('alertas');
              scrollTop();
            }}
            onOpenProject={() => {
              setTab('mas');
              setSubScreen('proyecto');
              scrollTop();
            }}
            onOpenGuide={() => {
              setTab('mas');
              setSubScreen('faq');
              scrollTop();
            }}
            hasAlerts={hasAlerts}
            onUpdate={update}
            onFlash={flash}
          />
        );

      case 'numeros':
        return (
          <Numeros
            state={state}
            view={numbersView}
            level={level}
            can={can}
            formOpen={formOpen}
            onChangeView={setNumbersView}
            onOpenProfile={() => {
              setTab('mas');
              setSubScreen('perfil');
              scrollTop();
            }}
            onOpenAlerts={() => {
              setTab('mas');
              setSubScreen('alertas');
              scrollTop();
            }}
            onIrACosteador={() => {
              setTab('costeador');
              setCostView('platillos');
              scrollTop();
            }}
            hasAlerts={hasAlerts}
            onPatch={patch}
            precio={entitlement?.price ?? null}
            precioNormal={entitlement?.listPrice ?? null}
            onOpenPaywall={() => setScreen('paywall')}
            onPrint={() => window.open('/print/resumen-financiero', '_blank', 'noopener')}
            onFlash={flash}
          />
        );

      case 'mas':
        return (
          <Mas
            state={state}
            sub={subScreen}
            entitlement={entitlement}
            can={can}
            platform={platform}
            diagnosis={diagnosis}
            formOpen={formOpen}
            onOpenSub={setSubScreen}
            onPatch={patch}
            onReplace={replace}
            onGo={go}
            onOpenPaywall={() => setScreen('paywall')}
            onFlash={flash}
            onRestartDiagnosis={() => {
              setObStep(0);
              setScreen('onboarding');
            }}
            onStartTour={() => {
              setScreen('app');
              abrirRecorrido();
            }}
            onInstalar={() => setInstalarForzada(true)}
            onActivate={async () => {
              // El acceso va con la cuenta: basta con volver a preguntarle al servidor.
              const ent = await refreshEntitlement();
              return ent?.licensed
                ? { ok: true }
                : { ok: false, message: 'No encontramos una compra con el correo de esta cuenta.' };
            }}
            onLogout={async () => {
              await logout();
              // Cerrar sesión saca de la app: el proyecto se queda en el
              // servidor, intacto, esperando el siguiente inicio de sesión.
              window.location.href = '/cuenta#login';
            }}
          />
        );
    }
  })();

  return (
    <div className="mrl-shell">
      {/* El hueco de abajo cambia según haya botón flotante que esquivar. */}
      <div className="mrl-scroll" ref={scrollRef}>
        {body}
      </div>

      {screen === 'app' ? (
        <>
          <nav className="mrl-nav" aria-label="Navegación principal">
            {TABS.map(({ id, label, ico, tambien, herramienta }) => {
              const active = tab === id || !!tambien?.includes(tab);
              const disabled = !accessReady && id !== 'mas';
              return (
                <button
                  key={id}
                  type="button"
                  className={active ? 'v3-tab-on' : undefined}
                  data-herramienta={herramienta ? id : undefined}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => {
                    setTab(id);
                    setVerPlan(false);
                    setSubScreen(null);
                    setNumbersView('home');
                    setFormOpen(false);
                    if (id === 'ruta' || id === 'cursos') {
                      setModuleId(null);
                      setOpenTaskKey(null);
                    }
                    scrollTop();
                  }}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    display: 'grid',
                    justifyItems: 'center',
                    gap: 3,
                    padding: '6px 0',
                    minHeight: 56,
                    cursor: 'pointer',
                    opacity: disabled ? 0.4 : 1,
                    color: active || herramienta ? 'var(--color-text)' : text(55),
                    fontFamily: 'var(--font-body)',
                  }}
                >
                  <span className="v3-tab-ico">
                    <Icono n={ico} size={22} />
                  </span>
                  <span style={{ fontSize: 11.5, fontWeight: active ? 800 : 600 }}>{label}</span>
                </button>
              );
            })}
          </nav>
        </>
      ) : null}

      {fabOpen ? (
        <Sheet title="Agregar algo nuevo" onClose={() => setFabOpen(false)}>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}>
            {FAB_ACTIONS.map((action) => (
              <button
                key={action.id}
                type="button"
                onClick={() => runFabAction(action.id)}
                style={{
                  textAlign: 'left',
                  border: '1.5px solid var(--color-divider)',
                  borderRadius: RADIUS.inner,
                  background: 'transparent',
                  color: 'var(--color-text)',
                  padding: 14,
                  cursor: 'pointer',
                  fontFamily: 'var(--font-body)',
                }}
              >
                <div style={{ fontSize: 14.5, fontWeight: 700 }}>{action.label}</div>
                <div style={{ fontSize: 12, color: text(60), marginTop: 2 }}>{action.hint}</div>
              </button>
            ))}
          </div>
        </Sheet>
      ) : null}

      {tourStep !== null ? (
        <Tour
          step={tourStep}
          onNext={() => {
            const next = tourStep + 1;
            if (next >= TOUR_STEPS.length) {
              setTourStep(null);
              patch({ settings: { ...state.settings, tourDone: true } });
              return;
            }
            setTourStep(next);
            const step = TOUR_STEPS[next];
            setTab(step.tab as Tab);
            if (step.view) setCostView(step.view as CostView);
            scrollTop();
          }}
          onSkip={() => {
            setTourStep(null);
            patch({ settings: { ...state.settings, tourDone: true } });
          }}
        />
      ) : null}

      {toast ? (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 112,
            zIndex: 70,
            padding: '12px 18px',
            borderRadius: RADIUS.pill,
            background: 'var(--color-neutral-900)',
            color: 'var(--color-neutral-100)',
            fontSize: 13.5,
            fontWeight: 600,
            boxShadow: 'var(--shadow-lg)',
            animation: 'mrlToast .2s ease both',
            maxWidth: '88%',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {toast}
        </div>
      ) : null}

      {screen === 'app' && !recorrido && ((!openTaskKey && instalarAbierta && shouldShowInstallSheet(platform, leccionesHechas)) || (instalarForzada && !platform.installed)) ? (
        <InstallSheet
          platform={platform}
          onClose={() => {
            setInstalarAbierta(false);
            setInstalarForzada(false);
          }}
          onFlash={flash}
        />
      ) : null}

      {cierreAbierto && cierre ? (
        <CierreDePrueba
          vence={cierre.vence}
          precio={entitlement?.price ?? null}
          precioNormal={entitlement?.listPrice ?? null}
          conCalculo={!!calculo}
          onComprar={() => {
            setCierreAbierto(false);
            setScreen('paywall');
          }}
          onDuda={() => {
            setCierreAbierto(false);
            setTab('mas');
            setSubScreen('ayuda');
            scrollTop();
          }}
          onPrimeraCuenta={() => {
            setCierreAbierto(false);
            go({ tab: 'numeros', view: 'presupuesto' });
          }}
          onCerrar={() => setCierreAbierto(false)}
        />
      ) : null}
      {bienvenidaWa && authReady && user && retomar !== undefined && !yaEmpezo ? (
        <BienvenidaWhatsapp telefono={telefonoDeMarcador(user.email)} diasDePrueba={LAUNCH.trialDays} onEmpezar={empezarDesdeWhatsapp} boton={irDesdeWa ? 'Calcular mi inversión' : undefined} />
      ) : null}

      {recorrido && screen === 'app' ? (
        <RecorridoGuiado
          cuenta={user?.id}
          onTerminar={(empezar) => {
            medir(EVENTOS.recorridoTerminado, { empezo: empezar });
            setRecorrido(false);
            if (!empezar) return;
            // Termina abriendo la primera lección con su video corriendo.
            setTab('ruta');
            setModuleId(PRIMERA_LECCION.modulo);
            setOpenTaskKey(PRIMERA_LECCION.key);
            setReproducir(PRIMERA_LECCION.key);
            scrollTop();
          }}
        />
      ) : null}

      {celebration ? (
        <Celebration
          state={celebration}
          onSiguiente={() => {
            const sig = celebration.siguiente;
            salirDelFestejo(() => {
              if (sig) go({ tab: 'ruta', module: sig.moduleId, task: sig.key }); // go() lo pasa a Certificaciones si es curso
            });
          }}
          onCalcular={() => {
            salirDelFestejo(() => go({ tab: 'numeros', view: 'presupuesto' }));
          }}
          onMapa={() => {
            const curso = celebration.curso ? celebration.moduleId : null;
            salirDelFestejo(() => {
              // Desde una certificación se vuelve a ella; desde la ruta, a los mundos.
              setTab(curso ? 'cursos' : 'ruta');
              setModuleId(curso);
              setOpenTaskKey(null);
              scrollTop();
            });
          }}
        />
      ) : null}

      {ofertaAbierta && entitlement?.listPrice ? (
        <OfertaLeccion
          precio={entitlement.price}
          precioNormal={entitlement.listPrice}
          vence={entitlement.trial.expiresAt}
          onSalir={(como) => {
            medir(EVENTOS.ofertaRespuesta, { como });
            const { seguir } = ofertaAbierta;
            setOfertaAbierta(null);
            if (como === 'comprar') window.location.href = '/pago';
            else seguir();
          }}
        />
      ) : null}

      {!online ? <OfflineGate onRetry={refreshEntitlement} /> : null}
    </div>
  );
}

/** Claves de tareas de seed: se exportan para las pruebas del flujo. */
export { taskKey, DEFAULT_FOOD_COST_TARGET };
