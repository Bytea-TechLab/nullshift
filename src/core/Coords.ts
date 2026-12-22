export const VIRTUAL_WIDTH = 480;
export const VIRTUAL_HEIGHT = 270;

export function getVirtualCanvasCoords(
  canvas: HTMLCanvasElement,
  clientX: number,
  clientY: number
): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  const scaleX = VIRTUAL_WIDTH / (rect.width || VIRTUAL_WIDTH);
  const scaleY = VIRTUAL_HEIGHT / (rect.height || VIRTUAL_HEIGHT);
  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY
  };
}
