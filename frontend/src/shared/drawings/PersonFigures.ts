import type { ComponentProps } from "react";
import type { Arm, Face, GroundShadow, Legs } from "@/shared/drawings/PersonParts";

/** The shapes of a figure around the center of its shadow, without the colors and hands of each person. */
export interface FigureShapes {
  shadow: Pick<ComponentProps<typeof GroundShadow>, "rx" | "ry">;
  legs: Omit<ComponentProps<typeof Legs>, "color">;
  /** How far each shoulder is from the middle of the body. */
  shoulderX: number;
  arm: Pick<ComponentProps<typeof Arm>, "fromY" | "thickness" | "handRadius">;
  shirt: { x: number; y: number; width: number; height: number; rx: number };
  face: Omit<ComponentProps<typeof Face>, "skinColor" | "hairColor" | "children">;
  /** The bun on the right of the head. */
  bun: { cx: number; cy: number; r: number };
  /** The two strands of long hair: the left edge of each and their shared size. */
  strands: { xs: readonly [number, number]; y: number; width: number; height: number; rx: number };
  /** The backpack: its left edge on each side of the drawing and its size. */
  backpack: {
    xs: Record<"left" | "right", number>;
    y: number;
    width: number;
    height: number;
    rx: number;
  };
}

/** The figures a person can have, in their own units. */
export class PersonFigures {
  /** The proportions of every adult, whose head has a radius of 12. */
  static readonly ADULT: FigureShapes = {
    shadow: { rx: 15, ry: 3 },
    legs: { xs: [-8, 2], y: -21, width: 6, height: 20, rx: 3 },
    shoulderX: 9,
    arm: { fromY: -43, thickness: 6, handRadius: 3.2 },
    shirt: { x: -12, y: -49, width: 24, height: 34, rx: 11 },
    face: {
      headX: 0, headY: -61, headRadius: 12,
      hairPath: "M-12 -61.5 A12 12 0 0 1 12 -61.5 Q5.4 -67.6 0 -66.4 Q-5.4 -67.6 -12 -61.5Z",
      eyeXs: [-4.2, 4.2], eyeY: -59.2, eyeRadius: 1.5,
      cheekXs: [-7.2, 7.2], cheekY: -55.5, cheekRadius: 2.3,
      smilePath: "M-2.8 -55.4 Q0 -52.4 2.8 -55.4", smileWidth: 1.2,
    },
    bun: { cx: 9, cy: -71.8, r: 5.04 },
    strands: { xs: [-13.2, 8.2], y: -63, width: 5, height: 18, rx: 2.5 },
    backpack: { xs: { left: -18.7, right: 8 }, y: -45.8, width: 10.7, height: 25.4, rx: 4.6 },
  };

  /** The proportions of every child, with a bigger head for their body than an adult: its radius is 9. */
  static readonly CHILD: FigureShapes = {
    shadow: { rx: 10.4, ry: 2.3 },
    legs: { xs: [-5.7, 1], y: -11.5, width: 4.8, height: 10.4, rx: 2.4 },
    shoulderX: 5.7,
    arm: { fromY: -23.8, thickness: 4.3, handRadius: 2.5 },
    shirt: { x: -8.5, y: -28.5, width: 17.1, height: 19, rx: 7.6 },
    face: {
      headX: 0, headY: -36.2, headRadius: 9,
      hairPath: "M-9 -36.6 A9 9 0 0 1 9 -36.6 Q4.1 -41.1 0 -40.2 Q-4.1 -41.1 -9 -36.6Z",
      eyeXs: [-2.8, 2.8], eyeY: -34.7, eyeRadius: 1.2,
      cheekXs: [-4.8, 4.8], cheekY: -31.9, cheekRadius: 1.6,
      smilePath: "M-2.2 -31.8 Q0 -29.5 2.2 -31.8", smileWidth: 0.9,
    },
    bun: { cx: 6.8, cy: -44.3, r: 3.8 },
    strands: { xs: [-9.9, 6.1], y: -37.7, width: 3.8, height: 13.5, rx: 1.9 },
    backpack: { xs: { left: -13.3, right: 5.7 }, y: -26.7, width: 7.6, height: 14.2, rx: 3.3 },
  };
}
