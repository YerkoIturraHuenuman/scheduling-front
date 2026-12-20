'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useContexto } from '@/hooks/use-contexto';
import { listarOfertasDelPeriodo, obtenerResumen } from '../../../_services/panel.service';
import { errorDePeriodo, PAGE_SIZE, periodoPorDefecto, totalPaginas } from '../../../_utils/panel';

export function usePanelPage() {
  const { centroId, usuario, hoy, rol } = useContexto();
  const [rango, setRango] = useState<{ desde: string; hasta: string } | null>(null);
  const [respuesta, setRespuesta] = useState('todas');
  const [pagina, setPagina] = useState(1);

  const periodo = rango ?? (hoy ? periodoPorDefecto(hoy) : { desde: '', hasta: '' });
  const errorPeriodo = errorDePeriodo(periodo.desde, periodo.hasta);
  const habilitado = Boolean(centroId && usuario && rol === 'jefa' && !errorPeriodo);

  const resumen = useQuery({
    queryKey: ['panel', 'resumen', centroId, periodo.desde, periodo.hasta],
    queryFn: ({ signal }) => obtenerResumen({ centroId: centroId!, ...periodo }, usuario!.id, signal),
    enabled: habilitado,
    placeholderData: (previo) => previo,
  });

  const ofertas = useQuery({
    queryKey: ['panel', 'ofertas', centroId, periodo.desde, periodo.hasta, respuesta, pagina],
    queryFn: ({ signal }) =>
      listarOfertasDelPeriodo(
        { centroId: centroId!, ...periodo, respuesta: respuesta === 'todas' ? undefined : respuesta, page: pagina, pageSize: PAGE_SIZE },
        usuario!.id,
        signal,
      ),
    enabled: habilitado,
    placeholderData: (previo) => previo,
  });

  const cambiarPeriodo = (cambio: Partial<{ desde: string; hasta: string }>) => {
    setRango({ ...periodo, ...cambio });
    setPagina(1);
  };

  return {
    esJefa: rol === 'jefa',
    periodo,
    errorPeriodo,
    cambiarDesde: (desde: string) => cambiarPeriodo({ desde }),
    cambiarHasta: (hasta: string) => cambiarPeriodo({ hasta }),
    soloHoy: () => hoy && cambiarPeriodo({ desde: hoy, hasta: hoy }),
    tresDias: () => hoy && cambiarPeriodo(periodoPorDefecto(hoy)),
    resumen: {
      datos: resumen.data,
      cargando: resumen.isPending && habilitado,
      error: resumen.error,
      reintentar: () => void resumen.refetch(),
    },
    ofertas: {
      datos: ofertas.data,
      cargando: ofertas.isPending && habilitado,
      error: ofertas.error,
      reintentar: () => void ofertas.refetch(),
      respuesta,
      cambiarRespuesta: (r: string) => {
        setRespuesta(r);
        setPagina(1);
      },
      pagina,
      paginas: totalPaginas(ofertas.data?.total ?? 0),
      anterior: () => setPagina((p) => Math.max(1, p - 1)),
      siguiente: () => setPagina((p) => p + 1),
    },
  };
}
