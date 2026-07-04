# Tiempo de Calidad

Progressive Web App que convierte tu tiempo libre en actividades significativas y variadas.

**Tagline:** Convierte tu tiempo libre en tu mayor ventaja.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS + shadcn/ui
- Framer Motion
- Supabase (Postgres + Auth + RLS)
- `@supabase/ssr` para sesiones con cookies en Next.js

## Configuración de Supabase

### 1. Variables de entorno

Copia `.env.example` a `.env.local`:

```bash
cp .env.example .env.local
```

Configura:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (o `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`)

### 2. Auth anónimo

En el dashboard de Supabase → **Authentication → Providers**, habilita **Anonymous sign-ins**.

La app crea una sesión anónima automáticamente para asociar los datos del usuario sin registro previo.

### 3. Migración de base de datos

Ejecuta el SQL en `supabase/migrations/20260704200000_initial_schema.sql` desde el SQL Editor de Supabase o con la CLI:

```bash
supabase db push
```

Incluye tablas `profiles`, `completed_activities`, `saved_suggestions` con **RLS** por `auth.uid()`.

### 4. Migración desde localStorage

Si tenías datos en localStorage, se migran automáticamente a Supabase en el primer inicio tras configurar las variables.

## Desarrollo

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Estructura

```
src/
├── app/
│   ├── actions/            # Server Actions (CRUD Supabase)
│   └── ...                 # Rutas
├── components/
├── data/
├── lib/
│   ├── db/                 # Mappers y derivaciones
│   ├── supabase/           # Clientes browser/server + middleware
│   └── ...
└── types/
supabase/migrations/        # Schema SQL
```

## Persistencia (Supabase)

| Antes (localStorage) | Ahora (Supabase)           |
|----------------------|----------------------------|
| `tdc_profile`        | `profiles`                 |
| `tdc_history`        | `completed_activities`     |
| `tdc_saved`          | `saved_suggestions`        |
| `tdc_category_last_used` | Derivado del historial |

Las mutaciones usan **Server Actions**; el middleware renueva la sesión con cookies.

## Fases implementadas

- **Fase 1:** Onboarding + motor de sugerencias
- **Fase 2:** Historial con visualizaciones + exportación
- **Fase 3:** Feedback inteligente + algoritmo de variedad
- **Supabase:** Persistencia en nube con RLS (sin localStorage)

## Próximas fases

- PWA completa (service worker, notificaciones)
- Integración IA para sugerencias dinámicas
- Auth con email / OAuth (upgrade desde anónimo)
