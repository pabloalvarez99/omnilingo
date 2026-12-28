import { Suspense } from "react";
import { loadHomeDomains } from "@/db/domains";

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col bg-zinc-50 text-zinc-950">
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-16">
        <header className="flex flex-col gap-3">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-zinc-500">
            Omnilingo
          </p>
          <h1 className="text-4xl font-semibold tracking-tight">
            Aprendizaje universitario activo
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-zinc-600">
            Tres dominios de entrada, un grafo de prerrequisitos y práctica
            deliberada. Este hito deja lista la base de datos y la forma del
            contenido.
          </p>
        </header>
        <Suspense
          fallback={
            <p className="rounded-2xl border border-zinc-200 bg-white px-5 py-4 text-zinc-600">
              Cargando dominios…
            </p>
          }
        >
          <DomainPanel />
        </Suspense>
      </main>
    </div>
  );
}

async function DomainPanel() {
  const result = await loadHomeDomains();

  switch (result.status) {
    case "unconfigured":
      return (
        <section className="rounded-2xl border border-dashed border-zinc-300 bg-white px-5 py-6">
          <h2 className="text-lg font-medium">Base de datos sin configurar</h2>
          <p className="mt-2 text-zinc-600">
            Define <code>DATABASE_URL</code> para leer los dominios desde
            Postgres. Mientras tanto la aplicación puede construirse sin
            conexión.
          </p>
        </section>
      );
    case "error":
      return (
        <section className="rounded-2xl border border-red-200 bg-white px-5 py-6">
          <h2 className="text-lg font-medium">No se pudieron leer los dominios</h2>
          <p className="mt-2 text-zinc-600">
            Revisa la conexión a Postgres y vuelve a cargar la página.
          </p>
        </section>
      );
    case "ok":
      if (result.domains.length === 0) {
        return (
          <section className="rounded-2xl border border-zinc-200 bg-white px-5 py-6">
            <h2 className="text-lg font-medium">Todavía no hay dominios</h2>
            <p className="mt-2 text-zinc-600">
              Ejecuta la migración y <code>npm run db:seed</code> para cargar
              Álgebra lineal, Cálculo diferencial y Fundamentos de CS.
            </p>
          </section>
        );
      }

      return (
        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-medium">Dominios</h2>
          <ul className="grid gap-4">
            {result.domains.map((domain) => (
              <li
                key={domain.slug}
                className="rounded-2xl border border-zinc-200 bg-white px-5 py-4"
              >
                <p className="text-sm text-zinc-500">{domain.slug}</p>
                <h3 className="mt-1 text-xl font-medium">{domain.title}</h3>
                <p className="mt-2 text-zinc-600">{domain.description}</p>
              </li>
            ))}
          </ul>
        </section>
      );
    default: {
      const exhaustive: never = result;
      return exhaustive;
    }
  }
}
