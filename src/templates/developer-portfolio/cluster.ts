/** A small website made of machines in three rows. Requests pass through one machine in each row. */
export const ROWS = [
  { name: "front", count: 2 },
  { name: "app", count: 4 },
  { name: "data", count: 3 },
];
/** Seconds a machine stays off, and seconds before the others notice. */
export const OFF_FOR = 14;
const NOTICE = 1.1;
const HOP = 0.5;

export type Machine = { id: number; name: string; row: number; slot: number; off: number; busy: number };
export type Request = { from: number; to: number; at: number; wait: number; age: number; tried: number; lost: number };
export type Second = { served: number; lost: number; ms: number };

const ENTRY = -1;

export class Cluster {
  machines: Machine[] = ROWS.flatMap((row, r) =>
    Array.from({ length: row.count }, (_, slot) => ({ id: 0, name: `${row.name}-${slot + 1}`, row: r, slot, off: 0, busy: 0 })),
  ).map((machine, id) => ({ ...machine, id }));
  requests: Request[] = [];
  history: Second[] = [];
  private now: number[] = [];
  private lost = 0;
  private clock = 0;
  private due = 0;

  constructor() {
    // run a minute ahead, so the graph is full when the page opens
    for (let i = 0; i < 2500; i++) this.step(0.025);
  }

  toggle(id: number) {
    const machine = this.machines[id];
    machine.off = machine.off > 0 ? 0 : OFF_FOR;
    machine.busy = 0;
  }
  restore() {
    for (const machine of this.machines) machine.off = 0;
  }

  /** The quietest machine in a row that the others still believe is on. */
  private pick(row: number, not = -2) {
    const open = this.machines.filter((m) => m.row === row && m.id !== not && (m.off === 0 || m.off > OFF_FOR - NOTICE));
    if (!open.length) return undefined;
    const least = Math.min(...open.map((m) => m.busy));
    const calm = open.filter((m) => m.busy === least);
    return calm[Math.floor(Math.random() * calm.length)];
  }

  step(dt: number) {
    for (const machine of this.machines) machine.off = Math.max(0, machine.off - dt);

    this.due += dt * 16;
    while (this.due > 1) {
      this.due -= 1;
      const first = this.pick(0);
      if (first) this.requests.push({ from: ENTRY, to: first.id, at: 0, wait: 0, age: 0, tried: 0, lost: 0 });
      else this.lost += 1;
    }

    for (const request of this.requests) {
      request.age += dt;
      if (request.lost) {
        request.lost += dt;
        continue;
      }
      if (request.at < 1) {
        request.at = Math.min(1, request.at + dt / HOP);
        if (request.at < 1) continue;
        const machine = this.machines[request.to];
        machine.busy += 1;
        request.wait = 0.06 * machine.busy;
      }
      const machine = this.machines[request.to];
      if (machine.off > 0) {
        machine.busy = Math.max(0, machine.busy - 1);
        const other = request.tried < 2 ? this.pick(machine.row, machine.id) : undefined;
        if (other) Object.assign(request, { from: machine.id, to: other.id, at: 0, tried: request.tried + 1 });
        else {
          request.lost = 0.001;
          this.lost += 1;
        }
        continue;
      }
      request.wait -= dt;
      if (request.wait > 0) continue;
      machine.busy = Math.max(0, machine.busy - 1);
      if (machine.row === ROWS.length - 1) {
        this.now.push(request.age * 40);
        request.lost = 99;
        continue;
      }
      const next = this.pick(machine.row + 1);
      if (next) Object.assign(request, { from: machine.id, to: next.id, at: 0, tried: 0 });
      else {
        request.lost = 0.001;
        this.lost += 1;
      }
    }
    this.requests = this.requests.filter((request) => request.lost < 0.7);

    this.clock += dt;
    if (this.clock >= 1) {
      this.clock -= 1;
      const sorted = this.now.sort((a, b) => a - b);
      this.history.push({ served: sorted.length, lost: this.lost, ms: sorted[Math.floor(sorted.length * 0.95)] ?? 0 });
      this.history = this.history.slice(-60);
      this.now = [];
      this.lost = 0;
    }
  }
}
