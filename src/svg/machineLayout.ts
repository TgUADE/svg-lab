export type MachineStatus = "ACTIVE" | "MAINTENANCE" | "INACTIVE";

export type MachineSeed = {
  id: string;
  label: string;
  svgId: string;
  x: number;
  y: number;
  w: number;
  h: number;
  status: MachineStatus;
};

export const CANVAS = {
  width: 1200,
  height: 900,
};

export const MACHINES_SEED: MachineSeed[] = [
  {
    id: "m-ums16I",
    label: "UMS 16 I",
    svgId: "ums16I",
    x: 130,
    y: 60,
    w: 200,
    h: 200,
    status: "ACTIVE",
  },
  {
    id: "m-vb63",
    label: "VB 63",
    svgId: "vb63",
    x: 300,
    y: 520,
    w: 150,
    h: 150,
    status: "ACTIVE",
  },

  // agregá todas las demás acá a mano
];
