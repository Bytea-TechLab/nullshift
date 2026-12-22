import { Box, WorldBox, Direction } from './Types';

export class HitboxSystem {
  /**
   * Converts local relative box to world coordinate AABB.
   * Ground y is root Y.
   * If facing left (direction = -1), local box x is flipped: world left = posX - (box.x + box.width)
   */
  public static toWorldBox(box: Box, posX: number, posY: number, direction: Direction): WorldBox {
    let left: number;
    let right: number;

    if (direction === 1) {
      left = posX + box.x;
      right = left + box.width;
    } else {
      left = posX - box.x - box.width;
      right = posX - box.x;
    }

    const top = posY + box.y;
    const bottom = top + box.height;

    return { left, right, top, bottom };
  }

  /**
   * Deterministic AABB intersection test
   */
  public static checkOverlap(a: WorldBox, b: WorldBox): boolean {
    return !(
      a.right < b.left ||
      a.left > b.right ||
      a.bottom < b.top ||
      a.top > b.bottom
    );
  }

  /**
   * Calculates intersection center point for sparks / hit fx
   */
  public static getIntersectionCenter(a: WorldBox, b: WorldBox): { x: number; y: number } {
    const left = Math.max(a.left, b.left);
    const right = Math.min(a.right, b.right);
    const top = Math.max(a.top, b.top);
    const bottom = Math.min(a.bottom, b.bottom);
    return {
      x: (left + right) / 2,
      y: (top + bottom) / 2
    };
  }
}
