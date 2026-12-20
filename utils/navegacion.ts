export type Rol = 'secretaria' | 'jefa';

export interface ItemNavegacion {
  href: string;
  etiqueta: string;
  icono: 'agenda' | 'cupos' | 'recordatorios' | 'panel';
  roles: Rol[];
}

export const NAVEGACION: ItemNavegacion[] = [
  { href: '/agenda', etiqueta: 'Agenda del día', icono: 'agenda', roles: ['secretaria', 'jefa'] },
  { href: '/cupos', etiqueta: 'Cupos liberados', icono: 'cupos', roles: ['secretaria', 'jefa'] },
  { href: '/recordatorios', etiqueta: 'Recordatorios', icono: 'recordatorios', roles: ['secretaria', 'jefa'] },
  { href: '/panel', etiqueta: 'Panel de recuperación', icono: 'panel', roles: ['jefa'] },
];

export const navegacionPara = (rol: Rol | undefined): ItemNavegacion[] =>
  rol ? NAVEGACION.filter((i) => i.roles.includes(rol)) : [];
