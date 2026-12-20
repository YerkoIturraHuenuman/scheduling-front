'use client';

import { usePathname } from 'next/navigation';
import { navegacionPara, type Rol } from '@/utils/navegacion';

export function useNavegacion(rol: Rol | undefined) {
  const ruta = usePathname();
  return navegacionPara(rol).map((item) => ({ ...item, activo: ruta === item.href || ruta.startsWith(`${item.href}/`) }));
}
