/** Undo and redo over immutable snapshots. */
export class History<T> {
  private past: T[] = [];
  private future: T[] = [];
  constructor(private cur: T, private readonly limit = 100) {}
  get value(): T { return this.cur; }
  get canUndo(): boolean { return this.past.length > 0; }
  get canRedo(): boolean { return this.future.length > 0; }
  push(v: T): void {
    this.past.push(this.cur);
    if (this.past.length > this.limit) this.past.shift();
    this.cur = v;
    this.future = [];
  }
  /** Changes the present without a step of its own. */
  amend(v: T): void { this.cur = v; }
  undo(): boolean {
    if (!this.past.length) return false;
    this.future.push(this.cur);
    this.cur = this.past.pop()!;
    return true;
  }
  redo(): boolean {
    if (!this.future.length) return false;
    this.past.push(this.cur);
    this.cur = this.future.pop()!;
    return true;
  }
  reset(v: T): void { this.cur = v; this.past = []; this.future = []; }
}
