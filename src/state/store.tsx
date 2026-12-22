'use client';

/**
 * Estado de la app del emprendedor.
 *
 * Dos mitades bien separadas:
 * - Lo que el usuario captura (`ProjectState`): vive aquí y se cachea localmente.
 * - El acceso (prueba / licencia / bloqueo): **lo decide el servidor**. La app
 *   sólo lo consulta y obedece; nunca lo calcula por su cuenta.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { capabilities as capabilitiesFor, type AccessLevel, type Capabilities } from '@/domain/access';
import {
  leerEntitlement,
  nivelDeAcceso,
  NIVEL_MAS_RESTRINGIDO,
  type Entitlement,
} from '@/domain/entitlement';
import { emptyProjectState, importBackup, type ProjectState } from '@/domain/projectState';
import { datosDeAtribucion, fuenteDeVisita } from '@/content/medicion';
import { getDeviceId } from '@/lib/device';
import { correoDeMarcador, telefonoDeMarcador } from '@/lib/cuentaWhatsapp';

const STATE_KEY = 'mrl.state.v3';
/** De qué cuenta es el caché local: una cuenta nueva en el mismo navegador no hereda el avance de otra. */
const STATE_OWNER_KEY = 'mrl.state.dueno';

export type { Entitlement };

type Action =
  | { type: 'replace'; state: ProjectState }
  | { type: 'patch'; patch: Partial<ProjectState> }
  | { type: 'update'; update: (state: ProjectState) => ProjectState };

function reducer(state: ProjectState, action: Action): ProjectState {
  switch (action.type) {
    case 'replace':
      return action.state;
    case 'patch':
      return { ...state, ...action.patch };
    case 'update':
      return action.update(state);
  }
}

export interface SessionUser {
  id: string;
  email: string;
  name: string;
}

export interface AuthOutcome {
  ok: boolean;
  message?: string;
  /** El usuario ya tenía proyecto guardado: se salta el onboarding. */
  hasProject?: boolean;
  /** Id del evento de registro, para que el píxel mande el mismo que el servidor. */
  registro?: string | null;
  /** A dónde mandarlo. Lo decide el servidor según el role de la cuenta. */
  redirectTo?: string;
}

interface StoreValue {
  state: ProjectState;
  patch: (patch: Partial<ProjectState>) => void;
  update: (update: (state: ProjectState) => ProjectState) => void;
  replace: (state: ProjectState) => void;
  /** Usuario en sesión, `null` si no ha entrado. */
  user: SessionUser | null;
  /** Ya se consultó al servidor quién está en sesión. */
  authReady: boolean;
  register: (input: { name: string; email: string; password: string }) => Promise<AuthOutcome>;
  login: (input: { email: string; password: string }) => Promise<AuthOutcome>;
  logout: () => Promise<void>;
  /** Guardado pendiente contra el servidor. */
  saving: boolean;
  /** Acceso resuelto en el servidor. `null` mientras se consulta o si no se entendió. */
  entitlement: Entitlement | null;
  /**
   * Nivel vigente. Única fuente para decidir qué se abre: ante una respuesta
   * ausente, rota o de una versión que no reconocemos, vale `bloqueado`.
   */
  level: AccessLevel;
  /** Ya hubo una respuesta del servidor, buena o mala. Antes de eso no se decide nada. */
  accessReady: boolean;
  /** Qué del último guardado no cupo en el nivel. Vacío = entró todo. */
  recortado: string[];
  olvidarRecorte: () => void;
  refreshEntitlement: () => Promise<Entitlement | null>;
  /** Reclama una licencia recién pagada (activación automática). */
  claim: () => Promise<boolean>;
  /** Activa con código, desde Más › Recuperar acceso. */
  activate: (code: string) => Promise<{ ok: boolean; message?: string }>;
  deviceId: string;
  online: boolean;
  /** Alcance vigente; en lo que responde el servidor, el más restringido. */
  can: Capabilities;
  toast: string | null;
  flash: (message: string) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

/** Mientras no se sabe el acceso, se asume lo mínimo: nunca se filtra de más. */
const PENDING_CAPABILITIES = capabilitiesFor(NIVEL_MAS_RESTRINGIDO);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => emptyProjectState());
  const [entitlement, setEntitlement] = useState<Entitlement | null>(null);
  const [online, setOnline] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [deviceId, setDeviceId] = useState('');
  const [user, setUser] = useState<SessionUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [accessReady, setAccessReady] = useState(false);
  const [recortado, setRecortado] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hydrated = useRef(false);
  const loadedFromServer = useRef(false);
  /** El estado viene del servidor tal cual: no hay que devolvérselo. */
  const recienAdoptado = useRef(false);
  // Última versión del estado, para consultarla dentro de callbacks sin
  // volver a crearlos en cada tecla.
  const latestState = useRef(state);
  latestState.current = state;

  /** Trae el proyecto guardado del servidor. Devuelve si ya había uno. */
  const loadProject = useCallback(async (): Promise<boolean> => {
    try {
      const response = await fetch('/api/project');
      if (!response.ok) return false;
      const data = (await response.json()) as { state: unknown | null };
      if (!data.state) return false;
      dispatch({ type: 'replace', state: importBackup(data.state) });
      loadedFromServer.current = true;
      return true;
    } catch {
      return false;
    }
  }, []);

  // Caché local mientras carga el servidor: evita el parpadeo en frío. Con
  // sesión abierta, la fuente de verdad del contenido es Postgres.
  useEffect(() => {
    setDeviceId(getDeviceId());
    try {
      const raw = window.localStorage.getItem(STATE_KEY);
      if (raw) dispatch({ type: 'replace', state: importBackup(JSON.parse(raw)) });
    } catch {
      // Un caché corrupto no puede impedir abrir la app.
    }
    hydrated.current = true;

    void (async () => {
      try {
        const response = await fetch('/api/auth/me');
        const data = (await response.json()) as { user: SessionUser | null };
        if (data.user) {
          try {
            const dueno = window.localStorage.getItem(STATE_OWNER_KEY);
            if (dueno && dueno !== data.user.id) dispatch({ type: 'replace', state: emptyProjectState() });
            window.localStorage.setItem(STATE_OWNER_KEY, data.user.id);
          } catch {
            // Sin almacenamiento no hay caché que se pueda mezclar.
          }
          setUser(data.user);
          const cargado = await loadProject();
          // Cuenta recién creada: todavía no hay proyecto en el servidor, así
          // que el perfil se siembra con los datos de la sesión. Sin esto el
          // tablero saluda con el marcador de posición en vez del nombre.
          if (!cargado) {
            const cuenta = data.user;
            dispatch({
              type: 'update',
              update: (current) => ({
                ...current,
                profile: {
                  ...current.profile,
                  name: current.profile.name || cuenta.name,
                  // Quien entró con el botón de WhatsApp no tiene correo: su
                  // teléfono es su usuario y va en el teléfono del perfil.
                  email: current.profile.email || (correoDeMarcador(cuenta.email) ? '' : cuenta.email),
                  phone: current.profile.phone || telefonoDeMarcador(cuenta.email),
                },
              }),
            });
          }
        }
      } catch {
        // Sin conexión el bloqueo de red se encarga.
      } finally {
        setAuthReady(true);
      }
    })();
  }, [loadProject]);

  // Guardado: caché local siempre, servidor con sesión abierta y con un respiro
  // para no mandar una petición por cada tecla.
  useEffect(() => {
    if (!hydrated.current) return;
    try {
      window.localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch {
      // Almacenamiento lleno o bloqueado: seguimos en memoria.
    }

    if (!user) return;
    if (recienAdoptado.current) {
      recienAdoptado.current = false;
      return;
    }

    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      setSaving(true);
      try {
        const respuesta = await fetch('/api/project', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          // El equipo viaja con el guardado: el servidor resuelve el nivel con
          // la misma regla que el entitlement, y así la API y la pantalla no
          // pueden discrepar sobre qué se puede escribir.
          body: JSON.stringify({ state, deviceId: getDeviceId() }),
        });
        /*
          El servidor recorta lo que el nivel no deja guardar. Se avisa en vez
          de fingir que guardó: quien capturó algo tiene derecho a saber que no
          quedó.
        */
        const datos = (await respuesta.json().catch(() => null)) as
          | { recortado?: string[]; state?: unknown }
          | null;
        const recortado = datos?.recortado ?? [];
        if (recortado.length) setRecortado(recortado);
        /*
          El servidor siembra las estimaciones del diagnóstico la primera vez y
          devuelve el estado ya lleno. Se adopta aquí para que la pantalla pase
          de ceros a sus números sin recargar.
        */
        if (datos?.state) {
          /*
            Lo que acaba de llegar ES lo guardado, así que el siguiente
            autoguardado no tiene nada que decir. Se salta uno: sin eso, el
            guardado que dispare esta misma adopción viajaría con el estado
            anterior y borraría los platillos recién sembrados, que son los
            únicos que el nivel de prueba sí deja escribir.
          */
          recienAdoptado.current = true;
          dispatch({ type: 'replace', state: importBackup(datos.state) });
        }
      } catch {
        setOnline(false);
      } finally {
        setSaving(false);
      }
    }, 900);

    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [state, user]);

  const refreshEntitlement = useCallback(async (): Promise<Entitlement | null> => {
    const id = getDeviceId();
    if (!id) return null;
    try {
      const response = await fetch('/api/licenses/entitlement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId: id }),
      });
      if (!response.ok) throw new Error(String(response.status));
      // Se revisa la forma antes de creerle: una respuesta a medias o de otra
      // versión del servidor no puede abrir nada.
      const data = leerEntitlement(await response.json());
      if (!data) throw new Error('respuesta-no-reconocida');
      setEntitlement(data);
      setOnline(true);
      return data;
    } catch {
      /*
        Cualquier fallo —sin red, un 500, un cuerpo que no se entiende— deja el
        acceso sin resolver, y sin resolver significa bloqueado. Se marca fuera
        de línea a propósito: así sale la pantalla de reintento, que se explica
        sola y reintenta cada 8 s, en vez del muro de pago, que le mentiría a
        quien ya pagó.
      */
      setEntitlement(null);
      setOnline(false);
      return null;
    } finally {
      setAccessReady(true);
    }
  }, []);

  // Revalidación en cada arranque y cuando vuelve la red.
  useEffect(() => {
    void refreshEntitlement();
    const back = () => void refreshEntitlement();
    const gone = () => setOnline(false);
    window.addEventListener('online', back);
    window.addEventListener('offline', gone);
    return () => {
      window.removeEventListener('online', back);
      window.removeEventListener('offline', gone);
    };
  }, [refreshEntitlement]);

  const claim = useCallback(async () => {
    const id = getDeviceId();
    try {
      const response = await fetch('/api/licenses/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId: id }),
      });
      const data = (await response.json()) as { ok: boolean };
      if (data.ok) await refreshEntitlement();
      return data.ok;
    } catch {
      setOnline(false);
      return false;
    }
  }, [refreshEntitlement]);

  const activate = useCallback(
    async (code: string) => {
      const id = getDeviceId();
      try {
        const response = await fetch('/api/licenses/activate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, deviceId: id }),
        });
        const data = (await response.json()) as { ok: boolean; message?: string };
        if (data.ok) await refreshEntitlement();
        return data;
      } catch {
        setOnline(false);
        return { ok: false, message: 'Necesitas conexión para desbloquear tu acceso.' };
      }
    },
    [refreshEntitlement],
  );

  const authenticate = useCallback(
    async (path: string, body: Record<string, unknown>): Promise<AuthOutcome> => {
      try {
        const response = await fetch(path, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...body, deviceId: getDeviceId() }),
        });
        const data = (await response.json()) as {
          ok: boolean;
          user?: SessionUser;
          message?: string;
          redirectTo?: string;
          registro?: string | null;
        };
        if (!data.ok || !data.user) return { ok: false, message: data.message ?? 'No pudimos entrar.' };

        setUser(data.user);
        const fromServer = await loadProject();
        await refreshEntitlement();
        // El perfil del proyecto hereda nombre y correo de la cuenta: si no,
        // el tablero saluda con el marcador de posición en vez del nombre.
        const cuenta = data.user;
        dispatch({
          type: 'update',
          update: (current) => ({
            ...current,
            profile: {
              ...current.profile,
              name: current.profile.name || cuenta.name,
              email: current.profile.email || cuenta.email,
            },
          }),
        });
        // Si el servidor todavía no tiene proyecto pero este equipo ya venía
        // capturando, no se manda al usuario a repetir el diagnóstico: su
        // avance local se sube en el siguiente guardado.
        const localAnswers = Object.keys(latestState.current.answers).length;
        return { ok: true, hasProject: fromServer || localAnswers >= 12, redirectTo: data.redirectTo, registro: data.registro };
      } catch {
        setOnline(false);
        return { ok: false, message: 'Necesitas conexión para entrar a tu cuenta.' };
      }
    },
    [loadProject, refreshEntitlement],
  );

  const register = useCallback(
    (input: { name: string; email: string; password: string }) =>
      authenticate('/api/auth/register', { ...input, fuente: fuenteDeVisita(), fbc: datosDeAtribucion().fbc }),
    [authenticate],
  );

  const login = useCallback(
    (input: { email: string; password: string }) => authenticate('/api/auth/login', input),
    [authenticate],
  );

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Aunque falle la red, en este equipo la sesión se cierra.
    }
    setUser(null);
    loadedFromServer.current = false;
    try {
      window.localStorage.removeItem(STATE_KEY);
      window.localStorage.removeItem(STATE_OWNER_KEY);
    } catch {
      // Sin caché que limpiar.
    }
    dispatch({ type: 'replace', state: emptyProjectState() });
  }, []);

  const flash = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      state,
      patch: (patch) => dispatch({ type: 'patch', patch }),
      update: (update) => dispatch({ type: 'update', update }),
      replace: (next) => dispatch({ type: 'replace', state: next }),
      user,
      authReady,
      register,
      login,
      logout,
      saving,
      entitlement,
      level: nivelDeAcceso(entitlement),
      accessReady,
      recortado,
      olvidarRecorte: () => setRecortado([]),
      refreshEntitlement,
      claim,
      activate,
      deviceId,
      online,
      can: entitlement?.capabilities ?? PENDING_CAPABILITIES,
      toast,
      flash,
    }),
    [
      state,
      user,
      authReady,
      accessReady,
      recortado,
      register,
      login,
      logout,
      saving,
      entitlement,
      refreshEntitlement,
      claim,
      activate,
      deviceId,
      online,
      toast,
      flash,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useStore debe usarse dentro de <StoreProvider>');
  return value;
}
