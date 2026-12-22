import { FighterActionState } from './Types';

export class FighterStateMachine {
  public static canAttack(state: FighterActionState): boolean {
    return (
      state === FighterActionState.IDLE ||
      state === FighterActionState.WALK_FORWARD ||
      state === FighterActionState.WALK_BACKWARD ||
      state === FighterActionState.CROUCH ||
      state === FighterActionState.JUMP
    );
  }

  public static canDefend(state: FighterActionState): boolean {
    return (
      state === FighterActionState.IDLE ||
      state === FighterActionState.WALK_FORWARD ||
      state === FighterActionState.WALK_BACKWARD ||
      state === FighterActionState.CROUCH
    );
  }

  public static canDodge(state: FighterActionState): boolean {
    return (
      state === FighterActionState.IDLE ||
      state === FighterActionState.WALK_FORWARD ||
      state === FighterActionState.WALK_BACKWARD ||
      state === FighterActionState.CROUCH
    );
  }

  public static canBurst(state: FighterActionState): boolean {
    // Can burst from neutral or to break out of hitstun
    return (
      state === FighterActionState.IDLE ||
      state === FighterActionState.WALK_FORWARD ||
      state === FighterActionState.WALK_BACKWARD ||
      state === FighterActionState.CROUCH ||
      state === FighterActionState.HITSTUN ||
      state === FighterActionState.BLOCK
    );
  }

  public static isInvulnerable(state: FighterActionState): boolean {
    return (
      state === FighterActionState.DODGE ||
      state === FighterActionState.BURST ||
      state === FighterActionState.KNOCKDOWN ||
      state === FighterActionState.WAKEUP
    );
  }

  public static isAirborne(state: FighterActionState): boolean {
    return state === FighterActionState.JUMP;
  }
}
