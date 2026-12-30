"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useBuildsStore } from "@/store/useBuildsStore";
import { fromCatalog, useConfiguratorStore, type Part } from "@/store/useConfiguratorStore";

export default function BuildsPage() {
  const { builds, removeBuild } = useBuildsStore();
  const loadBuild = useConfiguratorStore((s) => s.loadBuild);
  const router = useRouter();

  return (
    <div className="flex-1 overflow-y-auto bg-zinc-950 px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-white tracking-tight">My Builds</h1>
        <p className="text-zinc-400 mt-1 mb-6">Saved in this browser on this device. There are no accounts.</p>

        {builds.length === 0 ? (
          <div className="glass-panel rounded-xl p-6 text-center">
            <p className="text-zinc-400 mb-4">Nothing saved yet. Pick some parts, then press Save Build.</p>
            <Link href="/" className="inline-block px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg transition-colors">
              Open the configurator
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {builds.map((build) => {
              const parts = Object.values(fromCatalog(build.selectedParts)).filter((p): p is Part => p !== null);
              const total = parts.reduce((sum, p) => sum + p.price, 0);
              return (
                <li key={build.id} className="glass-panel rounded-xl p-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="font-semibold text-white">{build.name}</h2>
                    <span className="font-mono text-blue-400">${total.toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-zinc-500">Saved {new Date(build.date).toLocaleDateString()}</p>
                  <ul className="mt-2 text-sm text-zinc-300">
                    {parts.map((p) => <li key={p.id}>{p.name}</li>)}
                  </ul>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => { loadBuild(build.selectedParts, build.partColors); router.push("/"); }}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      Load
                    </button>
                    <button
                      onClick={() => removeBuild(build.id)}
                      className="px-4 py-2 text-sm text-zinc-400 hover:text-red-400 border border-white/10 rounded-lg transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
