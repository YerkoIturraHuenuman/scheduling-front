'use client';

import { useNavegacion } from './use-navegacion';
import { useContexto } from './use-contexto';

export type EstadoShell = 'cargando' | 'error' | 'elegir' | 'listo';

/** Decide qué muestra el armazón: carga, error, selección de usuario o la aplicación. */
export function useShell() {
  const { usuarios, usuario, rol, centro, cargando, error, reintentar, elegirUsuario, salir } = useContexto();
  const navegacion = useNavegacion(rol);

  const estado: EstadoShell = error ? 'error' : cargando ? 'cargando' : usuario ? 'listo' : 'elegir';

  return {
    estado,
    mensajeError: error ? 'No pudimos conectar con el servidor. Revisa que los servicios estén en marcha.' : '',
    reintentar,
    usuarios,
    usuario,
    centro,
    navegacion,
    elegirUsuario,
    cambiarUsuario: salir,
  };
}
