"use client";

import { useState } from "react";
import { useConfiguratorStore } from "@/store/useConfiguratorStore";

// No maker figure for rpm per volt or gearing was found for the motors in the catalog,
// so these start as round assumed numbers that can be changed.
const ASSUMED = { rpmPerVolt: "80", gearRatio: "8", tire: "24" };

/** No-load speed: motor rpm over the gear ratio, times one tire circumference per turn. */
function topSpeedMph(volts: number, rpmPerVolt: number, gearRatio: number, tireIn: number) {
  if (![volts, rpmPerVolt, gearRatio, tireIn].every((n) => Number.isFinite(n) && n > 0)) return null;
  const inchesPerMinute = ((volts * rpmPerVolt) / gearRatio) * Math.PI * tireIn;
  return Math.round((inchesPerMinute * 60) / 63360);
}

function Field({ label, value, onChange, disabled }: {
  label: string; value: string; onChange?: (v: string) => void; disabled?: boolean;
}) {
  return (
    <label className="flex items-center justify-between gap-2 text-xs text-zinc-400">
      <span>{label}</span>
      <input
        type="number"
        min="0"
        inputMode="decimal"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.value)}
        className="w-20 bg-zinc-800 border border-white/10 rounded px-2 py-1 text-right font-mono text-zinc-100 disabled:opacity-60"
      />
    </label>
  );
}

export function SpeedEstimate() {
  const { motor, battery, wheels } = useConfiguratorStore((s) => s.selectedParts);
  const [rpmPerVolt, setRpmPerVolt] = useState(ASSUMED.rpmPerVolt);
  const [gearRatio, setGearRatio] = useState(ASSUMED.gearRatio);
  const [tire, setTire] = useState(ASSUMED.tire);

  if (!motor || !battery) return null;

  const wheelTire = wheels?.specs?.tire_diameter_in;
  const tireShown = wheelTire ? String(wheelTire) : tire;
  const mph = topSpeedMph(Number(battery.specs?.voltage), Number(rpmPerVolt), Number(gearRatio), Number(tireShown));

  return (
    <div className="glass-panel rounded-lg p-4 space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-medium text-zinc-300">Estimated top speed</span>
        <span className="text-lg font-bold text-blue-400">{mph === null ? "?" : `about ${mph} mph`}</span>
      </div>
      <Field label="Motor rpm per volt (assumed)" value={rpmPerVolt} onChange={setRpmPerVolt} />
      <Field label="Gear ratio (assumed)" value={gearRatio} onChange={setGearRatio} />
      <Field
        label={wheelTire ? "Tire diameter, inches (sample wheels)" : "Tire diameter, inches (assumed)"}
        value={tireShown}
        onChange={setTire}
        disabled={!!wheelTire}
      />
      <p className="text-[11px] text-zinc-500">
        {mph === null
          ? "Enter a number above zero in each box."
          : `An estimate, not a figure for the ${motor.name}. It is the no-load speed at ${battery.specs?.voltage}V, so a real bike would be slower.`}
      </p>
    </div>
  );
}
