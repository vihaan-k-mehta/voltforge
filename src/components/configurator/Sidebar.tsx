"use client";

import { useConfiguratorStore, PartCategory, Part } from "@/store/useConfiguratorStore";
import { PARTS_BY_CATEGORY, PARTS_BY_ID } from "@/data/parts";
import { useBuildsStore } from "@/store/useBuildsStore";
import { SpeedEstimate } from "@/components/configurator/SpeedEstimate";
import { useState, useRef, useEffect, type FC } from "react";
import { ChevronRight, Settings2, Battery, Zap, Activity, Armchair, X, Disc3, ArrowUpDown, CircleDot } from "lucide-react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

const COLOR_SWATCHES = [
  { label: "Black",  hex: "#1a1a1a" },
  { label: "White",  hex: "#f0f0f0" },
  { label: "Silver", hex: "#9ca3af" },
  { label: "Red",    hex: "#ef4444" },
  { label: "Blue",   hex: "#3b82f6" },
  { label: "Gold",   hex: "#eab308" },
  { label: "Orange", hex: "#f97316" },
  { label: "Green",  hex: "#22c55e" },
];

function AnimatedPrice({ value }: { value: number }) {
  // Always start at 0 so server and client agree on initial render, then spring to real value
  const motionVal = useMotionValue(0);
  const spring = useSpring(motionVal, { stiffness: 120, damping: 20 });
  const display = useTransform(spring, (v) => `$${Math.round(v).toLocaleString()}`);

  useEffect(() => { motionVal.set(value); }, [value, motionVal]);

  return <motion.span suppressHydrationWarning>{display}</motion.span>;
}

function getSpecChips(category: PartCategory, specs: Part["specs"]): string[] {
  if (!specs) return [];
  const chips: string[] = [];
  switch (category) {
    case "frame":
    case "motor":
      if (specs.mount_type) chips.push(`${String(specs.mount_type).replace(/-/g, " ")} mount`);
      break;
    case "wheels":
      if (specs.tire_diameter_in) chips.push(`${specs.tire_diameter_in} in tire`);
      break;
    case "battery":
      if (specs.voltage)    chips.push(`${specs.voltage}V`);
      if (specs.connector)  chips.push(String(specs.connector).toUpperCase());
      break;
    case "controller":
      if (specs.max_voltage) chips.push(`≤ ${specs.max_voltage}V`);
      if (Array.isArray(specs.connectors) && specs.connectors.length)
        chips.push(specs.connectors.map((c: string) => c.toUpperCase()).join(" / "));
      break;
  }
  return chips.slice(0, 2);
}

const CATEGORIES: { id: PartCategory; label: string; icon: FC<{ className?: string }> }[] = [
  { id: "frame",      label: "Frame",      icon: Settings2 },
  { id: "motor",      label: "Motor",      icon: Zap },
  { id: "battery",    label: "Battery",    icon: Battery },
  { id: "controller", label: "Controller", icon: Activity },
  { id: "seat",       label: "Seat",       icon: Armchair },
  { id: "brakes",     label: "Brakes",     icon: Disc3 },
  { id: "suspension", label: "Suspension", icon: ArrowUpDown },
  { id: "wheels",     label: "Wheels",     icon: CircleDot },
];

export function Sidebar() {
  const { selectedParts, setPart, totalPrice, issues, clearBuild, partColors, setPartColor } = useConfiguratorStore();
  const [activeCategory, setActiveCategory] = useState<PartCategory | null>(null);
  const saveBuild = useBuildsStore((s) => s.saveBuild);
  const [saveNote, setSaveNote] = useState("");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flash = (note: string) => {
    setSaveNote(note);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => setSaveNote(""), 2000);
  };

  const handleSave = () => {
    if (!Object.values(selectedParts).some(Boolean)) return flash("Pick a part first");
    try {
      saveBuild(selectedParts, partColors);
      flash("Build Saved!");
    } catch {
      flash("Could not save"); // storage full or blocked
    }
  };

  const frameMount = selectedParts.frame?.specs?.mount_type;
  const noMotorFits = !!frameMount && !(PARTS_BY_CATEGORY.motor ?? []).some((m) => m.specs.mount_type === frameMount);

  return (
    <div className="flex flex-col h-full min-h-0 overflow-y-auto md:overflow-hidden bg-zinc-950/80 backdrop-blur-xl custom-scrollbar">
      <div className="shrink-0 p-4 md:p-6 border-b border-white/10">
        <h1 className="text-lg md:text-2xl font-bold text-white tracking-tight">Parts Catalog</h1>
        <p className="hidden md:block text-sm text-zinc-400 mt-1">Select components to build your setup.</p>

        <div className="mt-4 p-4 glass-panel rounded-lg flex justify-between items-center">
          <span className="text-zinc-300 font-medium">Estimated Total</span>
          <span className="text-xl font-bold text-blue-400" suppressHydrationWarning>
            <AnimatedPrice value={totalPrice()} />
          </span>
        </div>

        <div className="flex gap-2 mt-4">
          <button
            onClick={handleSave}
            className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-medium py-3 rounded-lg transition-colors"
          >
            {saveNote || "Save Build"}
          </button>
          <button
            onClick={() => clearBuild()}
            className="px-4 py-3 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10 border border-white/10 hover:border-red-500/30 transition-colors"
            title="Clear build"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="md:flex-1 md:overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {issues.length > 0 && (
          <div className="space-y-2">
            {issues.map((issue, idx) => (
              <div
                key={idx}
                className={cn(
                  "p-3 rounded-lg text-sm flex items-start gap-2",
                  issue.severity === 'error'   ? "bg-red-500/10 text-red-400 border border-red-500/20" :
                  issue.severity === 'warning' ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20" :
                                                 "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                )}
              >
                <Activity className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{issue.message}</span>
              </div>
            ))}
          </div>
        )}

        <SpeedEstimate />

        <AnimatePresence mode="wait">
          {!activeCategory ? (
            <motion.div
              key="categories"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.15 }}
              className="space-y-2"
            >
              {CATEGORIES.map((cat) => {
                const isSelected = !!selectedParts[cat.id];
                const Icon = cat.icon;
                return (
                  <div key={cat.id} className="flex items-center gap-2">
                    <button
                      onClick={() => setActiveCategory(cat.id)}
                      className="flex-1 flex items-center justify-between p-4 glass-button rounded-xl group"
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "p-2 rounded-lg transition-colors",
                          isSelected ? "bg-blue-500/20 text-blue-400" : "bg-white/5 text-zinc-400 group-hover:text-white"
                        )}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="text-left">
                          <div className="font-medium text-white">{cat.label}</div>
                          <div className="text-xs text-zinc-500">
                            {isSelected ? selectedParts[cat.id]?.name : "None selected"}
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-zinc-500 group-hover:text-white transition-colors" />
                    </button>
                    {isSelected && (
                      <button
                        onClick={() => setPart(cat.id, null)}
                        className="p-2 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0"
                        aria-label={`Remove ${cat.label}`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key="parts"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.15 }}
              className="space-y-4"
            >
              <button
                onClick={() => setActiveCategory(null)}
                className="text-sm text-zinc-400 hover:text-white flex items-center gap-1 transition-colors"
              >
                <ChevronRight className="w-4 h-4 rotate-180" /> Back to categories
              </button>

              <div className="space-y-2">
                {activeCategory === "motor" && noMotorFits && (
                  <p className="p-3 rounded-lg text-sm bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                    No motor in the catalog fits this frame.
                  </p>
                )}
                {(PARTS_BY_CATEGORY[activeCategory] ?? []).map((part) => {
                  const isSelected = selectedParts[activeCategory]?.id === part.id;

                  return (
                    <div key={part.id} className="relative">
                      <button
                        onClick={() => setPart(activeCategory, isSelected ? null : part)}
                        className={cn(
                          "w-full text-left p-4 rounded-xl border transition-all",
                          isSelected
                            ? "bg-blue-500/10 border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.15)]"
                            : "glass-button border-white/5 hover:border-white/20"
                        )}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="text-xs text-zinc-500 mb-1">{part.manufacturer}</div>
                            <div className="font-medium text-white">{part.name}</div>
                          </div>
                          <div className="font-mono text-sm text-blue-400">${part.price}</div>
                        </div>
                        {(() => {
                          const chips = getSpecChips(activeCategory, part.specs);
                          return chips.length > 0 ? (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {chips.map((chip) => (
                                <span key={chip} className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-zinc-400 font-mono">
                                  {chip}
                                </span>
                              ))}
                            </div>
                          ) : null;
                        })()}
                        {PARTS_BY_ID[part.id]?.note && (
                          <div className="mt-2 text-[10px] text-yellow-500/80 flex items-center gap-1">
                            <span>⚠</span>
                            <span>{PARTS_BY_ID[part.id]!.note}</span>
                          </div>
                        )}
                      </button>
                      {isSelected && PARTS_BY_ID[part.id]?.model && (
                        <div
                          className="mt-3 pt-3 border-t border-white/5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="text-[10px] text-zinc-500 uppercase tracking-wider mb-2">Color</div>
                          <div className="flex flex-wrap gap-1.5 items-center">
                            {COLOR_SWATCHES.map((swatch) => {
                              const active = (partColors[part.id] ?? PARTS_BY_ID[part.id]!.model!.color) === swatch.hex;
                              return (
                                <button
                                  key={swatch.hex}
                                  title={swatch.label}
                                  onClick={() => setPartColor(part.id, swatch.hex)}
                                  className={cn(
                                    "w-5 h-5 rounded-full border-2 transition-transform hover:scale-110",
                                    active ? "border-white scale-110" : "border-white/20"
                                  )}
                                  style={{ background: swatch.hex }}
                                />
                              );
                            })}
                            <label className="cursor-pointer" title="Custom color">
                              <span
                                className="block w-5 h-5 rounded-full border-2 border-dashed border-white/30 hover:border-white/60 transition-colors"
                                style={{
                                  background: COLOR_SWATCHES.some(s => s.hex === (partColors[part.id] ?? PARTS_BY_ID[part.id]!.model!.color))
                                    ? "transparent"
                                    : (partColors[part.id] ?? PARTS_BY_ID[part.id]!.model!.color)
                                }}
                              />
                              <input
                                type="color"
                                className="sr-only"
                                value={partColors[part.id] ?? PARTS_BY_ID[part.id]!.model!.color}
                                onChange={(e) => setPartColor(part.id, e.target.value)}
                              />
                            </label>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
                {(PARTS_BY_CATEGORY[activeCategory] ?? []).length === 0 && (
                  <div className="text-center p-8 text-zinc-500 text-sm">
                    No parts available in this category yet.
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
