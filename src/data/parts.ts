import type { PartCategory } from "@/store/useConfiguratorStore";

// ─── Types ────────────────────────────────────────────────────────────────────

type Vec3 = [number, number, number];

/** 3D model metadata. label is the short name shown in the Position Tool tab. */
export interface PartModel3D {
  type:      "glb" | "stl";
  url:       string;
  label:     string;
  color:     string;
  metalness: number;
  roughness: number;
  /** Extra turn, applied after rot, so the part faces forward (+z) and sits level. */
  turn?:     Vec3;
}

/** Places on a frame where parts go, measured from the frame's centre. */
export type MountSlot = "motor" | "battery" | "controller" | "seat";
export type Mounts = Record<MountSlot, Vec3>;

/**
 * For a frame: pos is where the middle of the model goes, so it stands on the floor.
 * For any other part: pos is a small adjustment from the frame's mount point.
 */
export interface MountOffset {
  pos:   Vec3;
  rot:   Vec3;
  scale: Vec3;
}

/** Single source of truth for every part in the catalog. Replaces MOCK_DB,
 *  MODEL_REGISTRY, and DEFAULT_TRANSFORMS. */
export interface PartConfig {
  id:           string;
  name:         string;
  category:     PartCategory;
  price:        number;
  manufacturer: string;
  specs:        Record<string, string | number | boolean | string[]>;
  /** Present when the part has a 3D model file. Absent → placeholder geometry. */
  model?:       PartModel3D;
  /** Transform of the model. Only set when model is set. */
  mountOffset?: MountOffset;
  /** Frames only. */
  mounts?:      Mounts;
  /** false = transforms are placeholder [0,0,0]/scale[1,1,1]. Triggers a
   *  warning in the Position Tool. true / absent = calibrated. */
  calibrated?:  boolean;
  /** Short warning shown in the sidebar card, e.g. known model issues. */
  note?:        string;
}

// ─── Parts Catalog ────────────────────────────────────────────────────────────

export const PARTS_CONFIG: PartConfig[] = [

  // ── Frames ──────────────────────────────────────────────────────────────────

  {
    id: "f1", name: "Light Bee X Frame", category: "frame",
    price: 450, manufacturer: "Sur-Ron",
    specs: { mount_type: "sur-ron" },
    model: { type: "glb", url: "/models/surronframe.draco.glb", label: "Sur-Ron Light Bee X",
             color: "#555555", metalness: 0.7, roughness: 0.3 },
    mountOffset: { pos: [0, 1.97, 0], rot: [-0.22, 1.55, 0.2], scale: [0.058, 0.058, 0.058] },
    mounts: { motor: [0.06, -1.38, 0.9], battery: [0, -0.01, 1.35], controller: [0, 0.64, 1.78], seat: [0, 1.19, -0.46] },
    calibrated: true,
  },
  {
    id: "f2", name: "Sting R Frame", category: "frame",
    price: 500, manufacturer: "Talaria",
    specs: { mount_type: "talaria" },
    model: { type: "glb", url: "/models/talaria.frame.draco.glb", label: "Talaria Sting R",
             color: "#555555", metalness: 0.7,  roughness: 0.3, turn: [-0.26, 0, 0] },
    mountOffset: { pos: [0, 1.71, 0], rot: [-0.52, 1.55, 0.85], scale: [5, 5, 5] },
    mounts: { motor: [0, -0.61, 0.81], battery: [0, 0.1, 1.45], controller: [0, 0.3, 1.9], seat: [0, 1.42, -0.75] },
    calibrated: true,
  },
  {
    id: "f3", name: "Ebox Frame", category: "frame",
    price: 380, manufacturer: "Ebox",
    specs: { mount_type: "ebox" },
    model: { type: "stl", url: "/models/Ebox%20Frame.stl", label: "Ebox Frame",
             color: "#777777", metalness: 0.6,  roughness: 0.4, turn: [0, Math.PI / 2, 0] },
    mountOffset: { pos: [0, 1.68, 0], rot: [-1.55159265358979, 0, 0], scale: [0.07, 0.07, 0.07] },
    mounts: { motor: [0, -0.9, -0.5], battery: [0, -0.5, 1.1], controller: [0, -0.15, 1.25], seat: [0, 1.32, -0.85] },
    calibrated: true,
  },
  {
    id: "f4", name: "Eride Pro SS Frame", category: "frame",
    price: 520, manufacturer: "Eride",
    specs: { mount_type: "eride" },
    model: { type: "stl", url: "/models/Eride%20Pro%20SS%20Frame.stl", label: "Eride Pro SS",
             color: "#888888", metalness: 0.65, roughness: 0.35 },
    mountOffset: { pos: [0, 1.77, 0], rot: [-1.49159265358979, -0.001592653589793, 3.13840734641021], scale: [0.05, 0.05, 0.05] },
    mounts: { motor: [-0.15, -1.1, 0.7], battery: [0, 0.05, 1.0], controller: [0, -0.15, 1.35], seat: [0, 1.44, -0.08] },
    calibrated: true,
  },
  {
    id: "f5", name: "Macfox X1S Frame", category: "frame",
    price: 420, manufacturer: "Macfox",
    specs: { mount_type: "macfox" },
    model: { type: "stl", url: "/models/Macfox%20X1S%20Frame.stl", label: "Macfox X1S",
             color: "#999999", metalness: 0.6,  roughness: 0.4 },
    mountOffset: { pos: [0, 1.49, 0], rot: [1.55840734641021, 3.13840734641021, -1.49159265358979], scale: [0.05, 0.05, 0.05] },
    mounts: { motor: [0, -0.9, 0.2], battery: [0, -0.1, 0.5], controller: [0, -0.35, 0.75], seat: [0, 1.5, -0.7] },
    calibrated: true,
  },
  {
    id: "f6", name: "Talaria X3 Frame", category: "frame",
    price: 540, manufacturer: "Talaria",
    specs: { mount_type: "talaria" },
    model: { type: "stl", url: "/models/Talaria%20X3%20Frame.stl", label: "Talaria X3",
             color: "#555555", metalness: 0.7,  roughness: 0.3, turn: [0, Math.PI / 2, 0] },
    mountOffset: { pos: [0, 1.73, 0], rot: [-1.55159265358979, -0.061592653589793, 0], scale: [0.05, 0.05, 0.05] },
    mounts: { motor: [0, -0.61, 0.81], battery: [0, 0.1, 1.45], controller: [0, 0.3, 1.9], seat: [0, 1.42, -0.75] },
    calibrated: true,
  },
  {
    id: "f7", name: "Tuttio Frame", category: "frame",
    price: 460, manufacturer: "Tuttio",
    specs: { mount_type: "tuttio" },
    model: { type: "stl", url: "/models/Tuttio%20Frame.stl", label: "Tuttio Frame",
             color: "#666666", metalness: 0.65, roughness: 0.35, turn: [0, Math.PI, 0] },
    mountOffset: { pos: [0, 1.67, 0], rot: [-1.61159265358979, -0.001592653589793, -0.001592653589793], scale: [0.05, 0.05, 0.05] },
    mounts: { motor: [0, -1.06, 0.32], battery: [0, -0.12, 0.9], controller: [0, 0.45, 1.52], seat: [0, 1.09, -0.88] },
    calibrated: true,
  },
  {
    id: "f8", name: "Yozma IN10 Frame", category: "frame",
    price: 470, manufacturer: "Yozma",
    specs: { mount_type: "yozma" },
    model: { type: "stl", url: "/models/Yozma%20IN10%20Frame.stl", label: "Yozma IN10",
             color: "#777777", metalness: 0.6,  roughness: 0.4 },
    mountOffset: { pos: [0, 1.67, 0], rot: [-1.49159265358979, 0, 0], scale: [0.05, 0.05, 0.05] },
    mounts: { motor: [0, -1.1, 0.2], battery: [0, -0.2, 0.9], controller: [0, 0.4, 1.6], seat: [0, 1.35, -0.7] },
    calibrated: true,
  },

  // ── Motors ──────────────────────────────────────────────────────────────────

  {
    id: "m1", name: "Sotion Motor", category: "motor",
    price: 899, manufacturer: "Sotion",
    specs: { mount_type: "talaria" },
    model: { type: "glb", url: "/models/sotionmotor.draco.glb", label: "Sotion Motor",
             color: "#cccccc", metalness: 0.85, roughness: 0.15, turn: [0, Math.PI / 2, 0] },
    mountOffset: { pos: [0, 0, 0], rot: [-1.55, 3.15, 6.27], scale: [0.52, 0.52, 0.52] },
    calibrated: true,
  },
  {
    id: "m2", name: "KO Moto Factory Spec", category: "motor",
    price: 950, manufacturer: "KO Moto",
    specs: { mount_type: "sur-ron" },
    model: { type: "glb", url: "/models/kofactoryspecmotor.draco.glb", label: "KO Factory Spec",
             color: "#eab308", metalness: 0.9,  roughness: 0.1 },
    mountOffset: { pos: [0, 0, 0], rot: [-1.55, 3.15, 6.27], scale: [0.0065, 0.0065, 0.0065] },
    calibrated: true,
  },
  {
    id: "m3", name: "Eride Pro SS 72V Motor", category: "motor",
    price: 870, manufacturer: "Eride",
    specs: { mount_type: "eride" },
    model: { type: "stl", url: "/models/Eride%20Pro%20SS%2072V%20Motor.stl", label: "Eride Pro Motor",
             color: "#aaaaaa", metalness: 0.8,  roughness: 0.2 },
    mountOffset: { pos: [0, 0, 0], rot: [-0.361592653589793, -1.61159265358979, 0], scale: [0.05, 0.05, 0.05] },
    calibrated: true,
  },

  // ── Batteries ───────────────────────────────────────────────────────────────

  {
    id: "b1", name: "Gladiator 72v 42Ah", category: "battery",
    price: 2100, manufacturer: "ChiBattery",
    specs: { voltage: 72, connector: "qs8" },
    // no model → placeholder geometry
    note: "No 3D model: shown as a plain box.",
  },
  {
    id: "b2", name: "EBMX 60v 60Ah", category: "battery",
    price: 2150, manufacturer: "EBMX",
    specs: { voltage: 60, connector: "supco" },
    // no model → placeholder geometry
    note: "No 3D model: shown as a plain box.",
  },
  {
    id: "b3", name: "Chi Battery", category: "battery",
    price: 1750, manufacturer: "ChiBattery",
    specs: { voltage: 72, connector: "xt90" },
    model: { type: "stl", url: "/models/Chi%20Battery.stl", label: "Chi Battery",
             color: "#ef4444", metalness: 0.3,  roughness: 0.7 },
    mountOffset: { pos: [0, 0, 0], rot: [0.538407346410207, 0, 0], scale: [0.045, 0.045, 0.045] },
    calibrated: true,
  },
  {
    id: "b4", name: "Tuttio Chi Battery", category: "battery",
    price: 1900, manufacturer: "Tuttio",
    specs: { voltage: 72, connector: "xt90" },
    model: { type: "stl", url: "/models/Tuttio%20Chi%20Battery.stl", label: "Tuttio Chi Battery",
             color: "#dc2626", metalness: 0.3,  roughness: 0.7, turn: [0, Math.PI, 0] },
    mountOffset: { pos: [0, 0, 0], rot: [-0.22, 0, 0], scale: [0.0465, 0.0465, 0.0465] },
    calibrated: true,
  },

  // ── Controllers ─────────────────────────────────────────────────────────────

  {
    id: "c1", name: "X-9000", category: "controller",
    price: 1050, manufacturer: "EBMX",
    specs: { max_voltage: 84, min_voltage: 48, connectors: ["qs8", "supco"] },
    // no model → placeholder geometry
    note: "No 3D model: shown as a plain box.",
  },
  {
    id: "c2", name: "BAC4000", category: "controller",
    price: 900, manufacturer: "ASI",
    specs: { max_voltage: 72, min_voltage: 48, connectors: ["supco"] },
    model: { type: "stl", url: "/models/BAC4000%20Controller.stl", label: "BAC4000",
             color: "#10b981", metalness: 0.5,  roughness: 0.5 },
    mountOffset: { pos: [0, 0, 0], rot: [0.358407346410207, 0, 1.6], scale: [0.0648, 0.0648, 0.0648] },
    calibrated: true,
  },
  {
    id: "c3", name: "Eride Pro Controller", category: "controller",
    price: 780, manufacturer: "Eride",
    specs: { max_voltage: 84, min_voltage: 48, connectors: ["xt90"] },
    model: { type: "stl", url: "/models/Eride%20Pro%20Controller.stl", label: "Eride Pro Ctrl",
             color: "#06b6d4", metalness: 0.5,  roughness: 0.5 },
    mountOffset: { pos: [0, 0, 0], rot: [0.418407346410207, 0, 3.13840734641021], scale: [0.05, 0.05, 0.05] },
    calibrated: true,
  },

  // ── Seat ────────────────────────────────────────────────────────────────────

  {
    id: "s1", name: "Eride OEM Seat", category: "seat",
    price: 185, manufacturer: "Eride",
    specs: {},
    model: { type: "stl", url: "/models/Eride%20OEM%20Seat.stl", label: "Eride OEM Seat",
             color: "#1c1c2e", metalness: 0.1,  roughness: 0.9 },
    mountOffset: { pos: [0, 0, 0], rot: [1.01840734641021, 3.10840734641021, 0], scale: [0.0757, 0.0757, 0.0757] },
    calibrated: true,
  },

  // ── Sample brakes, suspension and wheels ────────────────────────────────────
  // Placeholders so these categories can be tried. No real product, spec or price.

  {
    id: "br1", name: "Sample Two-Piston Brake Set", category: "brakes",
    price: 220, manufacturer: "Sample",
    specs: {},
    note: "Sample part and price, not a real product. No 3D model.",
  },
  {
    id: "br2", name: "Sample Four-Piston Brake Set", category: "brakes",
    price: 340, manufacturer: "Sample",
    specs: {},
    note: "Sample part and price, not a real product. No 3D model.",
  },
  {
    id: "su1", name: "Sample Coil Fork and Shock", category: "suspension",
    price: 520, manufacturer: "Sample",
    specs: {},
    note: "Sample part and price, not a real product. No 3D model.",
  },
  {
    id: "su2", name: "Sample Air Fork and Shock", category: "suspension",
    price: 890, manufacturer: "Sample",
    specs: {},
    note: "Sample part and price, not a real product. No 3D model.",
  },
  {
    id: "wh1", name: "Sample Wheel Set, 24 in tire", category: "wheels",
    price: 380, manufacturer: "Sample",
    specs: { tire_diameter_in: 24 },
    note: "Sample part and price, not a real product. No 3D model.",
  },
  {
    id: "wh2", name: "Sample Wheel Set, 21 in tire", category: "wheels",
    price: 340, manufacturer: "Sample",
    specs: { tire_diameter_in: 21 },
    note: "Sample part and price, not a real product. No 3D model.",
  },
];

// Used for parts chosen before a frame is.
export const DEFAULT_FRAME_POS: Vec3 = [0, 1.77, 0];
export const DEFAULT_MOUNTS: Mounts = PARTS_CONFIG.find((p) => p.id === "f4")!.mounts!;

// ─── Derived Lookup Maps ──────────────────────────────────────────────────────

/** O(1) lookup by part ID. */
export const PARTS_BY_ID: Record<string, PartConfig> =
  Object.fromEntries(PARTS_CONFIG.map(p => [p.id, p]));

/** O(1) lookup by category. Returns undefined for categories with no parts. */
export const PARTS_BY_CATEGORY: Partial<Record<PartCategory, PartConfig[]>> =
  PARTS_CONFIG.reduce<Partial<Record<PartCategory, PartConfig[]>>>((acc, p) => {
    if (!acc[p.category]) acc[p.category] = [];
    acc[p.category]!.push(p);
    return acc;
  }, {});
