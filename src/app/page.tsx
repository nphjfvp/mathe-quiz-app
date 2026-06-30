export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center">
      <div className="text-center space-y-6 max-w-lg">
        <h1 className="text-4xl font-bold tracking-tight">Mathe-App</h1>
        <p className="text-slate-400 text-lg">
          Lade Skripte hoch, löse Aufgaben handschriftlich und lass deine
          Lösungen von der KI korrigieren.
        </p>
        <div className="flex gap-4 justify-center">
          <a
            href="/upload"
            className="rounded-lg bg-blue-600 px-6 py-3 font-medium hover:bg-blue-500 transition-colors"
          >
            Skript hochladen
          </a>
          <a
            href="/learn"
            className="rounded-lg bg-slate-800 px-6 py-3 font-medium hover:bg-slate-700 transition-colors border border-slate-700"
          >
            Lernen starten
          </a>
        </div>
      </div>
    </main>
  );
}
