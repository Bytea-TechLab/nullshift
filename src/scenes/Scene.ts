export interface Scene {
  init(): void;
  updateTick(): void;
  render(ctx: CanvasRenderingContext2D): void;
  destroy(): void;
}
