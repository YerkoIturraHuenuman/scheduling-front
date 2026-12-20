# agenda-front

Interfaz del problema **No-show**: la secretaria ve la agenda del día, registra llegadas, inasistencias y cancelaciones, ofrece los cupos liberados a quien corresponde y envía recordatorios; la jefa ve cuántas horas se recuperan.

Next.js (App Router) + Tailwind 4. **Solo habla con `agenda-bff`**; no conoce los otros servicios.

## Ejecutar

```bash
pnpm install
cp .env.example .env          # NEXT_PUBLIC_BFF_URL=http://localhost:3003/api/v1
pnpm dev                      # http://localhost:3000
pnpm test                     # 77 pruebas de pantallas, hooks y utilidades
pnpm build                    # compilación de producción
```

Antes hay que levantar `agenda-service`, `notificaciones-service` y `agenda-bff` (ver el README de cada uno).
Sin login real: al entrar se elige quién actúa. **Patricia Vidal** (jefa) ve además el panel.

## Pantallas por historia

| Historia | Ruta | Qué resuelve |
|---|---|---|
| H1 | `/agenda` | Citas del día por profesional y box con su estado, marca de riesgo y aviso de cupos abiertos |
| H2 | `/agenda` | Menú por cita con solo los cambios válidos; cancelar y «no asistió» piden confirmar |
| H3 | `/cupos` | Cupos liberados y, en un panel lateral, a quién ofrecerlos y por qué |
| H4 | `/cupos?cupo=ID` | Ofrecer, registrar aceptó/rechazó/no contestó, historial de ofertas |
| H5 | `/panel` | Cupos liberados/recuperados, horas perdidas, respuestas e historial (solo la jefa) |
| Extra | `/recordatorios` | Cola de recordatorios ordenada por riesgo de inasistencia |

## Estructura (según la guía de carpetas del front)

```
app/
  (agenda)/ (cupos)/ (panel)/ (recordatorios)/     un módulo por área; sin cruzarse entre sí
    (pages)/<página>/page.tsx                      solo conecta una vista; sin lógica
    (pages)/<página>/_components/                  presentación de esa página
    (pages)/<página>/_hooks/                       estado, consultas y acciones de esa página
    _services/  _utils/                            llamadas al BFF y funciones puras del módulo
components/  hooks/  services/  utils/             lo compartido por 2+ módulos
```

Reglas que se respetan: ningún `.tsx` tiene estado ni llama a servicios (todo está en hooks); `_services` y `_utils` son TypeScript puro; un módulo nunca importa de otro (lo que usan dos módulos, como las etiquetas de respuesta o el paginador, subió a lo global).

## Decisiones

- **Tema**: violeta institucional con apoyo azul, fondos lavanda y tarjetas blancas (tokens en `app/globals.css`). Los neutros llevan un matiz violeta. Es una interfaz de trabajo diario: densa, sobria y consistente; la animación solo explica un cambio (entrada de paneles, pulsar) y se reduce con `prefers-reduced-motion`.
- **El color nunca es el único canal**: cada estado y cada marca de riesgo lleva su texto.
- **Reglas en el servidor, ayuda en pantalla**: el menú de cada cita solo ofrece los cambios válidos (R1) para no tentar a equivocarse, pero quien manda es el servidor; si rechaza un cambio, se muestra su mensaje tal cual y la pantalla se pone al día.
- **Lo irreversible pide confirmar** (cancelar, «no asistió», «aceptó»); lo reversible o de bajo costo se registra al tiro.
- **Estado de servidor con TanStack Query**: cada lectura se refresca sola (la agenda cada minuto, los cupos cada 30 s) y cada acción invalida lo que cambia (agenda, cupos, panel).
- **El cupo abierto vive en la URL** (`/cupos?cupo=ID`): el aviso de la agenda enlaza directo y se puede compartir.
- **Sin dependencia de zona horaria**: las horas llegan «de pared» y se leen tal cual.
- **Marca genérica**: el logotipo es propio y neutro; no replica ninguna marca institucional.

## Pruebas

Vitest + Testing Library con el BFF simulado por ruta. Cubren los criterios de aceptación visibles en pantalla: orden de candidatos (CA1), rechazo y paso a la siguiente (CA2), estados finales sin acciones (CA4), marca de riesgo (CA5), confirmación antes de lo irreversible, mensajes de error del servidor y el acceso al panel solo para la jefa.

## Fuera de alcance

Login real, envío real de mensajes, internacionalización y pruebas de punta a punta en navegador (queda como siguiente paso con Playwright).
