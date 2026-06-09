/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ExcavatorParams, WorkingRangeResults, LiftingRow } from '../types';

/**
 * Calculates excavator working ranges and forces based on mechanical parameters.
 * These utilize formulas calibrated to the standard Hyundai R210 Smart Plus.
 */
export function calculateWorkingRanges(params: ExcavatorParams): WorkingRangeResults {
  const { boomLength, armLength, bucketRadius, systemPressure, armCylinderBore, bucketCylinderBore } = params;

  // 1. A: Maximum Digging Reach (mm)
  // Exact physical sum: Boom + Arm + Bucket
  const maxDiggingReach = boomLength + armLength + bucketRadius;

  // 2. A': Digging Reach on Ground (mm)
  // Reach on ground takes elevation and joint limits into account
  // Calibrated linear combination:
  const reachOnGround = Math.round(0.923 * armLength + 1.247 * boomLength);

  // 3. B: Max Digging Depth (mm)
  const maxDiggingDepth = Math.round(1.0 * armLength + 0.6426 * boomLength);

  // 4. B': Max Digging Depth at 8' footer level (2440 mm level) (mm)
  const maxDiggingDepth8Ft = Math.round(1.0577 * armLength + 0.581 * boomLength);

  // 5. C: Vertical Wall Digging Depth (mm)
  const verticalWallDepth = Math.round(1.173 * armLength + 0.402 * boomLength);

  // 6. D: Maximum Digging Height (mm)
  const maxDiggingHeight = Math.round(0.481 * armLength + 1.4635 * boomLength);

  // 7. E: Maximum Dumping Height (mm)
  const maxDumpingHeight = Math.round(0.4615 * armLength + 0.9793 * boomLength);

  // 8. F: Minimum Swing Radius (mm)
  const minSwingRadius = Math.round(-0.1346 * armLength + 0.6872 * boomLength);

  // --- Force Calculations ---
  // A_bucket = pi * D_bucket^2 / 4 (mm^2)
  // Force_bucket_cyl = SystemPressure * A_bucket / 100 (in Newtons/10) or direct physics
  // Calibrated leverage multiplier: 0.4098 for the standard bucket linkage
  const bucketArea = (Math.PI * Math.pow(bucketCylinderBore, 2)) / 4; // mm^2
  // pressure is in bar. 1 bar = 0.1 N/mm^2.
  const bucketCylinderForceN = systemPressure * 0.1 * bucketArea; // Newtons
  const bucketDiggingForceKg = Math.round((bucketCylinderForceN / 9.80665) * 0.4098);
  const bucketDiggingForceKn = parseFloat(((bucketCylinderForceN * 0.4098) / 1000).toFixed(1));

  // A_arm = pi * D_arm^2 / 4 (mm^2)
  // Arm Leverage is inversely proportional to Arm Length: Factor = 622.8 / ArmLength
  const armArea = (Math.PI * Math.pow(armCylinderBore, 2)) / 4; // mm^2
  const armCylinderForceN = systemPressure * 0.1 * armArea; // Newtons
  const armLeverage = 622.8 / (armLength / 1000); // normalized arm length in meters
  const armCrowdForceKg = Math.round((armCylinderForceN / 9.80665) * (armLeverage * 0.001));
  const armCrowdForceKn = parseFloat(((armCylinderForceN * (armLeverage * 0.001)) / 1000).toFixed(1));

  return {
    maxDiggingReach,
    reachOnGround,
    maxDiggingDepth,
    maxDiggingDepth8Ft,
    verticalWallDepth,
    maxDiggingHeight,
    maxDumpingHeight,
    minSwingRadius,
    bucketDiggingForceKg,
    bucketDiggingForceKn,
    armCrowdForceKg,
    armCrowdForceKn,
  };
}

/**
 * Standard Lifting Capacity database of R210 Smart Plus
 * Model configurations: Boom 5.68m, Arm 2.40m, Shoe 600mm, Counterweight 3800kg
 */
export const LIFTING_CAPACITY_DATA: LiftingRow[] = [
  {
    height: 7.5,
    capacities: {
      1.5: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } }, // empty
      3.0: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      4.5: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      6.0: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      7.5: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      5.7: { front: { kg: 3970, lb: 8750, hydrated: true }, side: { kg: 3970, lb: 8750, hydrated: true } }, // Max reach 5.7m
    }
  },
  {
    height: 6.0,
    capacities: {
      1.5: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      3.0: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      4.5: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      6.0: { front: { kg: 3900, lb: 8600, hydrated: true }, side: { kg: 3900, lb: 8600, hydrated: true } },
      7.5: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      6.91: { front: { kg: 3920, lb: 8640, hydrated: true }, side: { kg: 3100, lb: 6830, hydrated: false } }, // Max reach 6.91m
    }
  },
  {
    height: 4.5,
    capacities: {
      1.5: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      3.0: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      4.5: { front: { kg: 5070, lb: 11180, hydrated: true }, side: { kg: 5070, lb: 11180, hydrated: true } },
      6.0: { front: { kg: 4320, lb: 9520, hydrated: false }, side: { kg: 3910, lb: 8620, hydrated: false } },
      7.5: { front: { kg: 4010, lb: 8840, hydrated: true }, side: { kg: 2560, lb: 5640, hydrated: false } },
      7.64: { front: { kg: 3950, lb: 8710, hydrated: true }, side: { kg: 2470, lb: 5450, hydrated: false } }, // Max reach
    }
  },
  {
    height: 3.0,
    capacities: {
      1.5: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      3.0: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      4.5: { front: { kg: 6630, lb: 14620, hydrated: true }, side: { kg: 5760, lb: 12700, hydrated: false } },
      6.0: { front: { kg: 5640, lb: 12430, hydrated: false }, side: { kg: 3760, lb: 8290, hydrated: false } },
      7.5: { front: { kg: 4060, lb: 8950, hydrated: false }, side: { kg: 2450, lb: 5400, hydrated: false } },
      8.02: { front: { kg: 3610, lb: 7960, hydrated: false }, side: { kg: 2150, lb: 4740, hydrated: false } }, // Max reach
    }
  },
  {
    height: 1.5,
    capacities: {
      1.5: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      3.0: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      4.5: { front: { kg: 8060, lb: 17770, hydrated: true }, side: { kg: 5200, lb: 11460, hydrated: false } },
      6.0: { front: { kg: 5440, lb: 11990, hydrated: false }, side: { kg: 3360, lb: 7410, hydrated: false } },
      7.5: { front: { kg: 3920, lb: 8640, hydrated: false }, side: { kg: 2320, lb: 5110, hydrated: false } },
      8.11: { front: { kg: 3450, lb: 7610, hydrated: false }, side: { kg: 2020, lb: 4450, hydrated: false } }, // Max reach
    }
  },
  {
    height: 0.0,
    capacities: {
      1.5: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      3.0: { front: { kg: 6120, lb: 13490, hydrated: true }, side: { kg: 6120, lb: 13490, hydrated: true } },
      4.5: { front: { kg: 8700, lb: 19180, hydrated: false }, side: { kg: 4920, lb: 10850, hydrated: false } },
      6.0: { front: { kg: 5440, lb: 11990, hydrated: false }, side: { kg: 3180, lb: 7010, hydrated: false } },
      7.5: { front: { kg: 3830, lb: 8440, hydrated: false }, side: { kg: 2230, lb: 4920, hydrated: false } },
      7.9: { front: { kg: 3520, lb: 7760, hydrated: false }, side: { kg: 2040, lb: 4500, hydrated: false } }, // Max reach
    }
  },
  {
    height: -1.5,
    capacities: {
      1.5: { front: { kg: 11080, lb: 24430, hydrated: true }, side: { kg: 9730, lb: 21450, hydrated: false } },
      3.0: { front: { kg: 8640, lb: 19050, hydrated: false }, side: { kg: 4870, lb: 10740, hydrated: false } },
      4.5: { front: { kg: 5370, lb: 11840, hydrated: false }, side: { kg: 3110, lb: 6860, hydrated: false } },
      6.0: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      7.5: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      7.39: { front: { kg: 3900, lb: 8600, hydrated: false }, side: { kg: 2260, lb: 4980, hydrated: false } }, // Max reach
    }
  },
  {
    height: -3.0,
    capacities: {
      1.5: { front: { kg: 11680, lb: 25750, hydrated: true }, side: { kg: 9970, lb: 21980, hydrated: false } },
      3.0: { front: { kg: 8120, lb: 17900, hydrated: true }, side: { kg: 4970, lb: 10960, hydrated: false } },
      4.5: { front: { kg: 5440, lb: 11990, hydrated: false }, side: { kg: 3180, lb: 7010, hydrated: false } },
      6.0: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      7.5: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      6.49: { front: { kg: 4830, lb: 10650, hydrated: false }, side: { kg: 2840, lb: 6260, hydrated: false } }, // Max reach
    }
  },
  {
    height: -4.5,
    capacities: {
      1.5: { front: { kg: 8970, lb: 19780, hydrated: true }, side: { kg: 8970, lb: 19780, hydrated: true } },
      3.0: { front: { kg: 6300, lb: 13890, hydrated: true }, side: { kg: 5260, lb: 11600, hydrated: false } },
      4.5: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      6.0: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      7.5: { front: { kg: 0, lb: 0, hydrated: false }, side: { kg: 0, lb: 0, hydrated: false } },
      5.0: { front: { kg: 5510, lb: 12150, hydrated: true }, side: { kg: 4480, lb: 9880, hydrated: false } }, // Max reach
    }
  }
];

/**
 * Performs bi-linear interpolation to lookup capacity for any custom height & radius.
 */
export function lookupLiftingCapacity(
  heightM: number,
  radiusM: number,
  overSide: boolean
): { kg: number; lb: number; hydrated: boolean; warning?: string } {
  // Bound check
  if (heightM > 7.5 || heightM < -4.5) {
    return { kg: 0, lb: 0, hydrated: false, warning: 'Height outside database range (-4.5m to 7.5m).' };
  }
  if (radiusM < 1.5 || radiusM > 8.5) {
    return { kg: 0, lb: 0, hydrated: false, warning: 'Radius outside database range (1.5m to 8.2m).' };
  }

  // Find the two surrounding heights in LIFTING_CAPACITY_DATA
  const sortedHeights = LIFTING_CAPACITY_DATA.map(r => r.height).sort((a,b) => b - a); // descending: 7.5 down to -4.5
  
  let hUpper = sortedHeights[0];
  let hLower = sortedHeights[sortedHeights.length - 1];
  for (let i = 0; i < sortedHeights.length - 1; i++) {
    if (heightM <= sortedHeights[i] && heightM >= sortedHeights[i+1]) {
      hUpper = sortedHeights[i];
      hLower = sortedHeights[i+1];
      break;
    }
  }

  const rowUpper = LIFTING_CAPACITY_DATA.find(r => r.height === hUpper)!;
  const rowLower = LIFTING_CAPACITY_DATA.find(r => r.height === hLower)!;

  // Helper to interpolate capacity at radius for a specific height row
  const getCapacityAtRadius = (row: LiftingRow, rad: number) => {
    // Collect non-zero radius keys for this row
    const radii = Object.keys(row.capacities)
      .map(Number)
      .filter(r => {
        const val = row.capacities[r];
        return val && (val.front.kg > 0 || val.side.kg > 0);
      })
      .sort((a, b) => a - b);

    if (radii.length === 0) return null;
    const maxRowRadius = Math.max(...radii);
    if (rad > maxRowRadius) return null; // out of reach for this height

    // Find surrounding radii in this row
    let rLower = radii[0];
    let rUpper = radii[radii.length - 1];

    if (rad <= rLower) {
      const capVal = row.capacities[rLower];
      const active = overSide ? capVal.side : capVal.front;
      return { kg: active.kg, lb: active.lb, hydrated: active.hydrated };
    }

    if (rad >= rUpper) {
      const capVal = row.capacities[rUpper];
      const active = overSide ? capVal.side : capVal.front;
      return { kg: active.kg, lb: active.lb, hydrated: active.hydrated };
    }

    for (let i = 0; i < radii.length - 1; i++) {
      if (rad >= radii[i] && rad <= radii[i+1]) {
        rLower = radii[i];
        rUpper = radii[i+1];
        break;
      }
    }

    const valLower = overSide ? row.capacities[rLower].side : row.capacities[rLower].front;
    const valUpper = overSide ? row.capacities[rUpper].side : row.capacities[rUpper].front;

    if (valLower.kg === 0 || valUpper.kg === 0) return null;

    // Linearly interpolate
    const rDiff = rUpper - rLower;
    const weight = rDiff === 0 ? 0 : (rad - rLower) / rDiff;
    const kg = Math.round(valLower.kg + weight * (valUpper.kg - valLower.kg));
    const lb = Math.round(valLower.lb + weight * (valUpper.lb - valLower.lb));
    const hydrated = valLower.hydrated && valUpper.hydrated; // conservative

    return { kg, lb, hydrated };
  };

  const capUpper = getCapacityAtRadius(rowUpper, radiusM);
  const capLower = getCapacityAtRadius(rowLower, radiusM);

  if (!capUpper && !capLower) {
    return { kg: 0, lb: 0, hydrated: false, warning: 'Outside physical lifting envelope at this configuration.' };
  }

  if (!capUpper) return { ...capLower!, warning: 'Approaching maximum physical vertical boundary.' };
  if (!capLower) return { ...capUpper!, warning: 'Approaching minimum physical vertical boundary.' };

  // Interpolate between hUpper and hLower
  const hDiff = hUpper - hLower;
  const hWeight = hDiff === 0 ? 0 : (hUpper - heightM) / hDiff; // weight for lower row

  const finalKg = Math.round(capUpper.kg + hWeight * (capLower.kg - capUpper.kg));
  const finalLb = Math.round(capUpper.lb + hWeight * (capLower.lb - capUpper.lb));
  const finalHydrated = hWeight < 0.5 ? capUpper.hydrated : capLower.hydrated;

  return {
    kg: finalKg,
    lb: finalLb,
    hydrated: finalHydrated
  };
}
