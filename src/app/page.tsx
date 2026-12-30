import { Suspense } from "react";
import { Scene } from "@/components/configurator/Scene";
import { Sidebar } from "@/components/configurator/Sidebar";
import { FrameLabel } from "@/components/configurator/FrameLabel";

export default function ConfiguratorPage() {
  return (
    <div className="flex-1 flex flex-col md:flex-row h-full min-h-0 overflow-hidden relative">
      {/* 3D Canvas Area */}
      <div className="relative h-[45vh] min-h-[280px] shrink-0 md:h-auto md:min-h-0 md:flex-1 bg-gradient-to-b from-zinc-900 to-black">
        <Suspense fallback={
          <div className="absolute inset-0 flex items-center justify-center text-white/50">
            Loading 3D Engine...
          </div>
        }>
          <Scene />
        </Suspense>
        
        {/* Overlay Stats/Info */}
        <div className="absolute top-2 left-2 md:top-4 md:left-4 glass-panel rounded-lg p-2 md:p-4 pointer-events-none">
          <h2 className="text-sm md:text-xl font-bold">Custom Build</h2>
          <FrameLabel />
        </div>
      </div>

      {/* Parts Selection Sidebar */}
      <div className="w-full md:w-96 glass-panel border-l border-t md:border-t-0 border-white/10 flex flex-col flex-1 min-h-0 md:flex-none md:h-full z-10">
        <Sidebar />
      </div>
    </div>
  );
}
