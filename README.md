# scheduling-front

Interfaz del problema **No-show**: la secretaria ve la agenda del día, registra llegadas, inasistencias y cancelaciones, ofrece los cupos liberados a quien corresponde y envía recordatorios; la jefatura ve cuántas horas se recuperan.

Next.js (App Router) + Tailwind 4. **Solo habla con `scheduling-bff`**; no conoce los otros servicios.

## Ejecutar

```bash
pnpm install
cp .env.example .env
pnpm dev
pnpm test
pnpm build
```

Abre en http://localhost:3000. `NEXT_PUBLIC_BFF_URL` se lee al compilar; la imagen de Docker usa por defecto la ruta relativa `/api/v1`, así un mismo origen sirve front y BFF (Caddy enruta `/api/*` al BFF). El contenedor escucha en el puerto 3002.

Antes hay que levantar `scheduling-service`, `notifications-service` y `scheduling-bff`. Al entrar se elige el nombre y se escribe el código de personal (los de prueba están en el README de la raíz); el BFF entrega un token firmado que se guarda en el almacenamiento local y se envía como `Authorization: Bearer`. Un `401` cierra la sesión. **Patricia Vidal** (jefatura) ve las mismas pantallas que la secretaria y además el panel.

## Pantallas por historia

| Historia | Ruta | Qué resuelve |
|---|---|---|
| H1 | `/schedule` | Citas del día por profesional y box con su estado, marca de riesgo y aviso de cupos abiertos |
| H2 | `/schedule` | Menú por cita con solo los cambios válidos; cancelar y «no asistió» piden confirmar |
| H3 | `/slots` | Cupos liberados y, en un panel lateral, a quién ofrecerlos y por qué |
| H4 | `/slots?slot=ID` | Ofrecer, registrar aceptó/rechazó/no contestó, historial de ofertas |
| H5 | `/dashboard` | Cupos liberados/recuperados, horas perdidas, respuestas e historial (solo la jefatura) |
| Extra | `/reminders` | Cola de recordatorios ordenada por riesgo de inasistencia |

## Estructura (según la guía de carpetas del front)

```
app/
  (schedule)/ (slots)/ (dashboard)/ (reminders)/   un módulo por área; sin cruzarse entre sí
    (pages)/<página>/page.tsx                      solo conecta una vista; sin lógica
    (pages)/<página>/_components/ _hooks/ _constants/  presentación, estado y constantes de esa página
    _services/ _utils/ _constants/                 llamadas al BFF, funciones puras y constantes del módulo
components/ hooks/ services/ utils/ constants/     lo compartido por 2+ módulos
```

Reglas que se respetan: ningún `.tsx` tiene estado ni llama a servicios (lo hacen los hooks); `_services` y `_utils` son TypeScript puro; no hay constantes al inicio de un archivo (viven en `constants/` o `_constants/`); los datos de prueba viven en `fixtures/` o `_fixtures/`.

## Decisiones

- **Cambios en vivo sin consultas repetidas**: una sola conexión SSE (`/events`) avisa cuando otra persona cambia algo. El front refresca en silencio lo afectado; solo avisa de lo que importa a otra persona, por ejemplo «Se liberó el cupo de las 14:30» con el botón para ofrecerlo, y ese aviso queda en la campana. Si la conexión se corta, reconecta con espera creciente y refresca todo al volver.
- **Historial de avisos**: la campana flotante guarda los últimos 20 avisos en el navegador (se borran al cambiar de usuario).
- **Tema**: violeta institucional con apoyo azul sobre fondos lavanda (tokens en `app/globals.css`). La animación solo explica un cambio y respeta `prefers-reduced-motion`.
- **El color nunca es el único canal**: cada estado y cada marca de riesgo lleva su texto.
- **Reglas en el servidor, ayuda en pantalla**: el menú de cada cita solo ofrece los cambios válidos (R1), pero quien manda es el servidor; si rechaza un cambio, se muestra su mensaje tal cual.
- **Lo irreversible pide confirmar**; lo reversible se registra al tiro.
- **Estado de servidor con TanStack Query**: cada lectura se refresca sola y cada acción invalida lo que cambia.
- **El cupo abierto vive en la URL**, para poder compartir el enlace.
- **Marca genérica**: el logotipo es propio y neutro; no replica ninguna marca institucional.

## Pruebas

Vitest + Testing Library con el BFF simulado por ruta. Cubren los criterios de aceptación visibles en pantalla.

## Video de portada

El video promocional en bucle de la pantalla de ingreso (20 s, cinco escenas con fotos de personas y textos del centro) se genera con Remotion desde `video/` (proyecto aparte, fuera del build de Next). El resultado queda en `public/videos/` (`cover-loop.webm`, `cover-loop.mp4` y `cover-poster.jpg`). Con movimiento reducido activado en el sistema se muestra solo el póster.

```bash
cd video && pnpm install
```

```bash
pnpm studio
```

```bash
pnpm render
```

Si Chrome headless de Remotion no arranca, agregar `--browser-executable="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"` a los comandos `render:*`.
