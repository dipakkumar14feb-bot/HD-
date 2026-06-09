/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ExcavatorParams {
  boomLength: number;      // mm (std. 5680)
  armLength: number;       // mm (std. 2400)
  bucketRadius: number;     // mm (std. 1400)
  systemPressure: number;   // bar (std. 330)
  armCylinderBore: number;  // mm (std. 135)
  bucketCylinderBore: number; // mm (std. 120)
}

export interface WorkingRangeResults {
  maxDiggingReach: number;         // A
  reachOnGround: number;           // A'
  maxDiggingDepth: number;         // B
  maxDiggingDepth8Ft: number;      // B'
  verticalWallDepth: number;       // C
  maxDiggingHeight: number;       // D
  maxDumpingHeight: number;       // E
  minSwingRadius: number;          // F
  bucketDiggingForceKg: number;    // kgf
  bucketDiggingForceKn: number;    // kN
  armCrowdForceKg: number;         // kgf
  armCrowdForceKn: number;         // kN
}

export interface SpreadsheetCell {
  id: string; // e.g. "B3"
  value: string; // Raw input or formula like "=B1+B2"
  computedValue: string | number;
  formula?: string;
  isFormula: boolean;
  type: 'input' | 'formula' | 'label' | 'header';
  label?: string;
  unit?: string;
}

export interface LiftingRow {
  height: number; // meters, e.g. 7.5, 6.0, 4.5, 3.0, 1.5, 0.0, -1.5, -3.0, -4.5
  capacities: {
    [radius: number]: {
      front: { kg: number; lb: number; hydrated: boolean }; // hydrated means hydraulic limit '*'
      side: { kg: number; lb: number; hydrated: boolean };
    };
  };
}
