# scheduling-front

| | Dev | Contenedor |
|---|---|---|
| Puerto | 3000 | 3002 |

## Cómo ejecutarlo

Requisitos: Node 24 y pnpm. Deben estar andando `scheduling-service`, `notifications-service` y `scheduling-bff`.

**Primera vez:**

```bash
pnpm install
pnpm bootstrap
```

**Desde la segunda vez:**

```bash
pnpm dev
```

Abre http://localhost:3000. Los códigos de acceso de prueba están en el README de la raíz.

## Scripts disponibles

| Comando | Qué hace |
|---|---|
| `pnpm dev` | `next dev -p 3000` |
| `pnpm build` / `pnpm start` | Compila y sirve |
| `pnpm lint` | Revisa tipos (`tsc --noEmit`) |

## Ejecutar con Docker

Alternativa a `pnpm dev`: el front corre en un contenedor, sin usar Node local. Queda en el puerto 3002.

```bash
docker compose up --build
```

## Variables de entorno

| Variable | Para qué |
|---|---|
| `NEXT_PUBLIC_BFF_URL` | dirección del BFF desde el navegador; se lee al compilar. La imagen usa `/api/v1` (mismo origen) |
| `BFF_URL` | dirección del BFF desde el servidor de Next (server actions); por defecto `http://localhost:3003/api/v1` |

## Cómo habla con el BFF

- **Lecturas**: fetch desde el navegador con TanStack Query (`services/http-client.ts`).
- **Escrituras** (login, renovar sesión, cambiar estado de cita, ofrecer cupo, registrar respuesta, generar y enviar recordatorios): server actions que reciben el token como argumento.
- **Cambios en vivo**: una conexión SSE (`/events`, `services/event-stream.ts`); si se corta, reconecta con espera creciente y refresca todo al volver.
- El token se guarda en memoria del navegador; un `401` cierra la sesión.

## Pantallas

| Historia | Ruta | Qué resuelve |
|---|---|---|
| H1, H2 | `/schedule` | Citas del día con estado y riesgo; cambiar estado con solo las transiciones válidas |
| H3, H4 | `/slots` | Cupos liberados, a quién ofrecerlos y registrar la respuesta (`?slot=ID` abre un cupo) |
| H5 | `/dashboard` | Panel de jefatura |
| Extra | `/reminders` | Recordatorios ordenados por riesgo |

## Estructura

```
app/
  (schedule)/ (slots)/ (dashboard)/ (reminders)/   un módulo por área
    (pages)/<página>/page.tsx                      solo conecta la vista
    (pages)/<página>/_components/ _hooks/          presentación y lógica de la página
    _services/<recurso>/                           .service (llamadas al BFF) y .actions (server actions)
    _types/ _utils/ _constants/                    tipos, funciones puras y constantes del módulo
components/ hooks/ services/ types/ utils/ constants/  lo compartido entre módulos
```

Reglas:

- Los `.tsx` no tienen estado ni llaman a servicios: eso va en los hooks.
- `_services` solo tiene llamadas al BFF; los tipos van en `_types`.
- `_services` y `_utils` son TypeScript puro.
- Las constantes van en `constants/` o `_constants/` del módulo, nunca al inicio de un archivo ni dentro de la página.
- Un módulo no importa de otro; lo compartido sube a la carpeta global.
