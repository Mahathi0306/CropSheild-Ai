import { API_BASE_URL, USE_MOCK_API } from "./utils/config.js";

function App() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <section className="max-w-xl w-full bg-white border border-slate-200 rounded-xl shadow-sm p-8">
        <span className="inline-block text-xs font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full mb-4">
          Module 1 · feature/frontend
        </span>
        <h1 className="text-2xl font-bold text-slate-900">CropShield AI</h1>
        <p className="mt-2 text-sm text-slate-600">
          Frontend workspace scaffolded and ready for implementation. Application
          pages, authentication, dashboards, and AI investigation views are not
          implemented yet.
        </p>

        <div className="mt-6 rounded-lg bg-slate-50 border border-slate-200 p-4 text-xs text-slate-700 space-y-1">
          <p>
            <strong>API Base URL:</strong> {API_BASE_URL}
          </p>
          <p>
            <strong>Mock Mode:</strong> {USE_MOCK_API ? "Enabled" : "Disabled"}
          </p>
          <p>
            <strong>Contract:</strong> docs/api-contract.md
          </p>
        </div>
      </section>
    </main>
  );
}

export default App;
