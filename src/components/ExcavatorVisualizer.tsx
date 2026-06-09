/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AlertTriangle, ShieldCheck, HelpCircle } from 'lucide-react';
import { ExcavatorParams, WorkingRangeResults } from '../types';

interface VisualizerProps {
  params: ExcavatorParams;
  results: WorkingRangeResults;
  selectedDimension: string | null;
  setSelectedDimension: (dim: string | null) => void;
}

type ConfigurationPreset = 'default' | 'reach' | 'depth' | 'height' | 'min_swing';

export default function ExcavatorVisualizer({
  params,
  results,
  selectedDimension,
  setSelectedDimension,
}: VisualizerProps) {
  const [preset, setPreset] = useState<ConfigurationPreset>('default');

  // SVG coordinate systems
  // 1 meter = 32 pixels
  const scale = 32;
  const originX = 400; // Center offset
  const originY = 440; // Ground line (y = 0)

  const toPxX = (m: number) => originX - m * scale; // Digs left
  const toPxY = (m: number) => originY - m * scale;

  // Joint lengths in meters
  const boomM = params.boomLength / 1000;
  const armM = params.armLength / 1000;
  const bucketM = params.bucketRadius / 1000;

  // Mechanical validation rules for physically impossible/self-interfering geometries
  const boomRatio = armM / boomM;
  const bucketRatio = bucketM / armM;
  const combinedRatio = (armM + bucketM) / boomM;

  const hasBoomArmViolation = boomRatio > 0.65;
  const hasBucketArmViolation = bucketRatio > 0.60;
  const hasLeverageViolation = combinedRatio > 0.90;

  const errors: { title: string; desc: string; type: 'boom-arm' | 'bucket-arm' | 'leverage' }[] = [];

  if (hasBoomArmViolation) {
    errors.push({
      title: 'Boom-to-Arm Limit Exceeded',
      desc: `Arm length is ${(boomRatio * 100).toFixed(1)}% of Boom length (max limit is 65%). Forearm length creates excessive bending torque on the joint, causing structural safety failure and cabin clearance collision when retracted.`,
      type: 'boom-arm'
    });
  }

  if (hasBucketArmViolation) {
    errors.push({
      title: 'Bucket Linkage Interference',
      desc: `Bucket radius is ${(bucketRatio * 100).toFixed(1)}% of Arm length (max limit is 60%). At this size, the bucket teeth will physically collide with the arm cylinder chassis or main boom stick during pivot rotation.`,
      type: 'bucket-arm'
    });
  }

  if (hasLeverageViolation) {
    errors.push({
      title: 'Extreme Leverage Footprint',
      desc: `Combined arm & bucket reaches ${(combinedRatio * 100).toFixed(1)}% of Boom length (max limit is 90%). Extends the machine center of gravity critically beyond track stability margins, leading to major tipping hazard at full extension.`,
      type: 'leverage'
    });
  }

  const isImpossibleGeometry = errors.length > 0;

  // Joint angle states based on configurations presets
  let boomAngle = 50; // degrees from horizontal
  let armAngle = -60; // degrees relative to boom
  let bucketAngle = 40; // degrees relative to arm

  if (preset === 'reach') {
    boomAngle = 20;
    armAngle = -10;
    bucketAngle = 5;
  } else if (preset === 'depth') {
    boomAngle = -25;
    armAngle = -45;
    bucketAngle = 60;
  } else if (preset === 'height') {
    boomAngle = 65;
    armAngle = 40;
    bucketAngle = -30;
  } else if (preset === 'min_swing') {
    boomAngle = 75;
    armAngle = -110;
    bucketAngle = 100;
  }

  // Kinematics solver
  const boomPivotX = 0.8; // pivot point offset from center of rotation (m)
  const boomPivotY = 1.2; // height of boom pivot (m)

  const bPivotPxX = toPxX(boomPivotX);
  const bPivotPxY = toPxY(boomPivotY);

  // Joint 1: Boom Tip
  const rBoomAngleRad = (boomAngle * Math.PI) / 180;
  const bTipX = boomPivotX + boomM * Math.cos(rBoomAngleRad);
  const bTipY = boomPivotY + boomM * Math.sin(rBoomAngleRad);
  const bTipPxX = toPxX(bTipX);
  const bTipPxY = toPxY(bTipY);

  // Joint 2: Arm Tip (Bucket connection)
  const rArmAngleRad = ((boomAngle + armAngle) * Math.PI) / 180;
  const aTipX = bTipX + armM * Math.cos(rArmAngleRad);
  const aTipY = bTipY + armM * Math.sin(rArmAngleRad);
  const aTipPxX = toPxX(aTipX);
  const aTipPxY = toPxY(aTipY);

  // Joint 3: Bucket tip
  const rBucketAngleRad = ((boomAngle + armAngle + bucketAngle) * Math.PI) / 180;
  const bucketTipX = aTipX + bucketM * Math.cos(rBucketAngleRad);
  const bucketTipY = aTipY + bucketM * Math.sin(rBucketAngleRad);
  const bucketTipPxX = toPxX(bucketTipX);
  const bucketTipPxY = toPxY(bucketTipY);

  // Cylinders & attachment kinematics helper lines
  // Boom cylinders
  const bcylBodyStartX = toPxX(0.4);
  const bcylBodyStartY = toPxY(0.4);
  const bcylRodEndX = bPivotPxX + (bTipPxX - bPivotPxX) * 0.45;
  const bcylRodEndY = bPivotPxY + (bTipPxY - bPivotPxY) * 0.45;

  // Arm cylinder
  const acylBodyStartX = bPivotPxX + (bTipPxX - bPivotPxX) * 0.3;
  const acylBodyStartY = bPivotPxY + (bTipPxY - bPivotPxY) * 0.3;
  const acylRodEndX = bTipPxX + (aTipPxX - bTipPxX) * 0.25;
  const acylRodEndY = bTipPxY + (aTipPxY - bTipPxY) * 0.25;

  // Envelopes: Pre-calculate typical limits for smooth arcs drawing
  const A_m = results.maxDiggingReach / 1000;
  const B_m = results.maxDiggingDepth / 1000;
  const D_m = results.maxDiggingHeight / 1000;
  const E_m = results.maxDumpingHeight / 1000;
  const C_m = results.verticalWallDepth / 1000;
  const F_m = results.minSwingRadius / 1000;

  // Grid constants
  const metersX = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const metersY = [9, 8, 7, 6, 5, 4, 3, 2, 1, 0, -1, -2, -3, -4, -5, -6];

  const feetLabels = [
    { ft: 35, m: 10.67 },
    { ft: 30, m: 9.14 },
    { ft: 25, m: 7.62 },
    { ft: 20, m: 6.1 },
    { ft: 15, m: 4.57 },
    { ft: 10, m: 3.05 },
    { ft: 5, m: 1.52 },
    { ft: 0, m: 0 }
  ];

  return (
    <div className="flex flex-col bg-slate-900 border border-slate-700/60 rounded-xl overflow-hidden shadow-xl" id="excavator-visualizer">
      {/* Preset Postures header */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-950/80 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-400 animate-pulse" />
          <span className="text-xs font-mono font-medium text-slate-300 tracking-wider uppercase">
            Articulated Simulation
          </span>
        </div>
        <div className="flex gap-1.5">
          {(['default', 'reach', 'depth', 'height', 'min_swing'] as ConfigurationPreset[]).map((p) => (
            <button
              key={p}
              id={`preset-${p}`}
              onClick={() => setPreset(p)}
              className={`px-2.5 py-1 text-[10px] font-mono tracking-tight capitalize rounded border transition-all ${
                preset === p
                  ? 'bg-amber-500 hover:bg-amber-600 border-amber-400 text-slate-950 font-semibold'
                  : 'bg-slate-850 hover:bg-slate-800 border-slate-700/80 text-slate-400'
              }`}
            >
              {p.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Canvas drawing */}
      <div className="relative w-full overflow-hidden bg-slate-950/40 select-none">
        <svg viewBox="0 0 540 680" className="w-full h-auto">
          {/* DEFINITIONS for gradient fills and markers */}
          <defs>
            <radialGradient id="aurora" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(245, 158, 11, 0.12)" />
              <stop offset="100%" stopColor="rgba(15, 23, 42, 0)" />
            </radialGradient>
            <linearGradient id="envelope-fill" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(245, 158, 11, 0.08)" />
              <stop offset="100%" stopColor="rgba(245, 158, 11, 0.02)" />
            </linearGradient>
            <marker id="arrow-start" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
            </marker>
            <marker id="arrow-end" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
            </marker>
            <marker id="dim-arrow-blue-start" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
            </marker>
            <marker id="dim-arrow-blue-end" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
            </marker>
          </defs>

          {/* Glow / Ambient background */}
          <circle cx={toPxX(5)} cy={toPxY(2)} r={6 * scale} fill="url(#aurora)" />

          {/* GRID: Horizontal grid lines (Meters) */}
          {metersY.map((y) => (
            <g key={`y-grid-${y}`} className="opacity-25">
              <line
                id={`grid-y-line-${y}`}
                x1={toPxX(-2)}
                y1={toPxY(y)}
                x2={toPxX(12)}
                y2={toPxY(y)}
                stroke={y === 0 ? '#64748b' : '#334155'}
                strokeWidth={y === 0 ? '1.5' : '1'}
                strokeDasharray={y === 0 ? 'none' : '3,3'}
              />
              <text
                id={`grid-y-text-${y}`}
                x={toPxX(11.4)}
                y={toPxY(y) + 4}
                fill="#94a3b8"
                fontSize="10"
                fontFamily="JetBrains Mono, SFMono-Regular, monospace"
                textAnchor="end"
              >
                {y}
              </text>
            </g>
          ))}

          {/* GRID: Vertical grid lines (Meters) */}
          {metersX.map((x) => (
            <g key={`x-grid-${x}`} className="opacity-25">
              <line
                id={`grid-x-line-${x}`}
                x1={toPxX(x)}
                y1={toPxY(9.5)}
                x2={toPxX(x)}
                y2={toPxY(-6.5)}
                stroke={x === 0 ? '#64748b' : '#334155'}
                strokeWidth={x === 0 ? '1.5' : '1'}
                strokeDasharray={x === 0 ? 'none' : '3,3'}
              />
              <text
                id={`grid-x-text-${x}`}
                x={toPxX(x)}
                y={toPxY(-6.2)}
                fill="#94a3b8"
                fontSize="10"
                fontFamily="JetBrains Mono, SFMono-Regular, monospace"
                textAnchor="middle"
              >
                {x}
              </text>
            </g>
          ))}

          {/* Grid Unit indicator labels */}
          <text x={toPxX(11.2)} y={toPxY(9.2)} fill="#e2e8f0" fontSize="10" fontWeight="bold" fontFamily="monospace">
            (meters)
          </text>

          {/* FEET RULER & TICKS at the bottom */}
          <line x1={toPxX(-1)} y1={toPxY(-5.5)} x2={toPxX(11.5)} y2={toPxY(-5.5)} stroke="#475569" strokeWidth="1.5" />
          {feetLabels.map((f, i) => (
            <g key={`feet-${i}`} className="opacity-40">
              <line
                id={`feet-tick-${i}`}
                x1={toPxX(f.m)}
                y1={toPxY(-5.5)}
                x2={toPxX(f.m)}
                y2={toPxY(-5.5) + 6}
                stroke="#475569"
                strokeWidth="1.5"
              />
              <text
                id={`feet-text-${i}`}
                x={toPxX(f.m)}
                y={toPxY(-5.5) + 18}
                fill="#cbd5e1"
                fontSize="9"
                fontFamily="JetBrains Mono"
                textAnchor="middle"
              >
                {f.ft}
              </text>
            </g>
          ))}
          <text x={toPxX(-0.5)} y={toPxY(-5.5) + 16} fill="#cbd5e1" opacity="0.4" fontSize="9" fontFamily="monospace">
            0 (ft)
          </text>

          {/* COOPERATIVE VISUAL ENVELOPE: Shaded region that represents the maximum capability */}
          {/* We will draw a smooth SVG path describing the sweep envelope based on calculated stats */}
          <path
            id="envelope-path"
            d={`
              M ${toPxX(F_m)} ${toPxY(0)}
              Q ${toPxX(F_m + 0.5)} ${toPxY(E_m / 2)}, ${toPxX(F_m + 1)} ${toPxY(E_m)}
              C ${toPxX(A_m * 0.4)} ${toPxY(D_m)}, ${toPxX(A_m * 0.85)} ${toPxY(D_m * 0.95)}, ${toPxX(A_m * 0.9)} ${toPxY(E_m)}
              Q ${toPxX(A_m)} ${toPxY(E_m / 2)}, ${toPxX(A_m)} ${toPxY(0)}
              A ${A_m * scale} ${A_m * scale} 0 0 1 ${toPxX(0)} ${toPxY(-B_m)}
              Q ${toPxX(C_m * 0.8)} ${toPxY(-B_m * 0.98)}, ${toPxX(0.5)} ${toPxY(-C_m)}
              L ${toPxX(0.5)} ${toPxY(0)}
              Z
            `}
            fill="url(#envelope-fill)"
            stroke="#f59e0b"
            strokeWidth="2.5"
            strokeDasharray="6,4"
            className="transition-all duration-500 ease-out"
          />

          {/* EXCAVATOR CHASSIS (Tracks and Cabin) */}
          {/* 1. Ground Tracks */}
          <g id="excavator-tracks" className="fill-slate-800 stroke-slate-750 stroke-2">
            <rect x={toPxX(1.6)} y={toPxY(0.6)} width="96" height="20" rx="6" fill="#1e293b" />
            <circle cx={toPxX(1.4)} cy={toPxY(0.3)} r="10" fill="#0f172a" />
            <circle cx={toPxX(-0.4)} cy={toPxY(0.3)} r="10" fill="#0f172a" />
            <rect x={toPxX(1.3)} y={toPxY(0.25)} width="60" height="8" fill="#334155" />
          </g>

          {/* 2. Slewing Ring (Upper body connection) */}
          <rect x={toPxX(1.0)} y={toPxY(0.85)} width="40" height="8" fill="#475569" rx="2" />

          {/* 3. Cabin & Upper Carriage Structure */}
          <g id="excavator-cabin" className="transition-transform duration-300">
            {/* Counterweight */}
            <path d={`M ${toPxX(-1.2)} ${toPxY(0.8)} L ${toPxX(-0.4)} ${toPxY(0.8)} L ${toPxX(-0.5)} ${toPxY(1.7)} L ${toPxX(-1.4)} ${toPxY(1.4)} Z`} fill="#f59e0b" stroke="#0f172a" strokeWidth="1.5" />
            {/* Cab Structure */}
            <path d={`M ${toPxX(-0.5)} ${toPxY(0.8)} L ${toPxX(0.9)} ${toPxY(0.8)} L ${toPxX(0.8)} ${toPxY(2.2)} L ${toPxX(-0.5)} ${toPxY(1.9)} Z`} fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
            {/* Operator Glass */}
            <path d={`M ${toPxX(0.3)} ${toPxY(1.3)} L ${toPxX(0.7)} ${toPxY(1.3)} L ${toPxX(0.65)} ${toPxY(2.1)} L ${toPxX(0.3)} ${toPxY(2.0)} Z`} fill="#38bdf8" opacity="0.7" />
            <rect x={toPxX(0.72)} y={toPxY(1.6)} width="3" height="15" fill="#f59e0b" />
            {/* Engine Hood and Brand labels */}
            <rect x={toPxX(-0.4)} y={toPxY(1.5)} width="24" height="6" fill="#e2e8f0" opacity="0.3" rx="1" />
            <text x={toPxX(-0.2)} y={toPxY(1.15)} fill="#ffffff" fontSize="8" fontWeight="bold" fontFamily="sans-serif">
              HYUNDAI
            </text>
          </g>

          {/* ARTICULATED LINKAGE: BOOM, ARM, BUCKET */}
          <g id="kinematic-arms" className="transition-all duration-500 ease-out">
            {/* A. Boom Cylinders */}
            <line x1={bcylBodyStartX} y1={bcylBodyStartY} x2={bcylRodEndX} y2={bcylRodEndY} stroke="#e2e8f0" strokeWidth="5.5" strokeLinecap="round" />
            <line x1={bcylBodyStartX} y1={bcylBodyStartY} x2={bcylRodEndX - (bTipPxX - bPivotPxX) * 0.15} y2={bcylRodEndY - (bTipPxY - bPivotPxY) * 0.15} stroke="#334155" strokeWidth="8" strokeLinecap="round" />

            {/* B. Boom Assembly */}
            <path
              id="boom-body"
              d={`
                M ${bPivotPxX - 6} ${bPivotPxY + 6}
                Q ${bPivotPxX + (bTipPxX - bPivotPxX) * 0.3} ${bPivotPxY + (bTipPxY - bPivotPxY) * 0.45 + 18}, ${bTipPxX - 4} ${bTipPxY + 4}
                L ${bTipPxX + 4} ${bTipPxY - 4}
                Q ${bPivotPxX + (bTipPxX - bPivotPxX) * 0.3} ${bPivotPxY + (bTipPxY - bPivotPxY) * 0.45 - 18}, ${bPivotPxX + 6} ${bPivotPxY - 6}
                Z
              `}
              fill="#1e293b"
              stroke={hasBoomArmViolation || hasLeverageViolation ? '#ef4444' : '#f59e0b'}
              strokeWidth={hasBoomArmViolation || hasLeverageViolation ? '2.5' : '1.5'}
            />
            {/* Boom brand label */}
            <text
              id="boom-text-brand"
              x={bPivotPxX + (bTipPxX - bPivotPxX) * 0.5}
              y={bPivotPxY + (bTipPxY - bPivotPxY) * 0.5 + 4}
              transform={`rotate(${(boomAngle - 10)}, ${bPivotPxX + (bTipPxX - bPivotPxX) * 0.5}, ${bPivotPxY + (bTipPxY - bPivotPxY) * 0.5})`}
              fill="#ffffff"
              fontSize="10"
              fontWeight="bold"
              opacity="0.9"
              textAnchor="middle"
            >
              HYUNDAI
            </text>

            {/* C. Arm Cylinder (on top of boom) */}
            <line x1={acylBodyStartX} y1={acylBodyStartY} x2={acylRodEndX} y2={acylRodEndY} stroke="#cbd5e1" strokeWidth="3.5" strokeLinecap="round" />
            <line x1={acylBodyStartX} y1={acylBodyStartY} x2={acylRodEndX - (aTipPxX - bTipPxX) * 0.08} y2={acylRodEndY - (aTipPxY - bTipPxY) * 0.08} stroke="#475569" strokeWidth="5.5" strokeLinecap="round" />

            {/* D. Arm (Dipstick) Assembly */}
            <path
              id="arm-body"
              d={`
                M ${bTipPxX - 5} ${bTipPxY - 5}
                L ${aTipPxX - 3} ${aTipPxY - 3}
                L ${aTipPxX + 3} ${aTipPxY + 3}
                L ${bTipPxX + 5} ${bTipPxY + 5}
                Z
              `}
              fill="#334155"
              stroke={hasBoomArmViolation || hasBucketArmViolation || hasLeverageViolation ? '#ef4444' : '#cbd5e1'}
              strokeWidth={hasBoomArmViolation || hasBucketArmViolation || hasLeverageViolation ? '2' : '1'}
            />

            {/* E. Bucket Linkage and Bucket */}
            {/* Hydraulic Bucket Cylinder */}
            <line
              x1={bTipPxX + (aTipPxX - bTipPxX) * 0.8}
              y1={bTipPxY + (aTipPxY - bTipPxY) * 0.8}
              x2={aTipPxX + (bucketTipPxX - aTipPxX) * 0.3}
              y2={aTipPxY + (bucketTipPxY - aTipPxY) * 0.3}
              stroke="#64748b"
              strokeWidth="2"
            />
            {/* Curved Digging Bucket */}
            <path
              id="bucket-body"
              d={`
                M ${aTipPxX} ${aTipPxY}
                Q ${aTipPxX + (bucketTipPxX - aTipPxX) * 0.7 + 10} ${aTipPxY + (bucketTipPxY - aTipPxY) * 0.7 - 25}, ${bucketTipPxX} ${bucketTipPxY}
                L ${bucketTipPxX - 8} ${bucketTipPxY + 6}
                Q ${aTipPxX + (bucketTipPxX - aTipPxX) * 0.7 - 6} ${aTipPxY + (bucketTipPxY - aTipPxY) * 0.7 + 10}, ${aTipPxX - 12} ${aTipPxY + 12}
                Z
              `}
              fill="#1e293b"
              stroke={hasBucketArmViolation || hasLeverageViolation ? '#ef4444' : '#f59e0b'}
              strokeWidth={hasBucketArmViolation || hasLeverageViolation ? '2.5' : '1.5'}
            />
            {/* Bucket claws / teeth */}
            <line x1={bucketTipPxX} y1={bucketTipPxY} x2={bucketTipPxX - 10} y2={bucketTipPxY + 4} stroke={hasBucketArmViolation ? '#ef4444' : '#f59e0b'} strokeWidth="2" />
            <line x1={bucketTipPxX - 4} y1={bucketTipPxY - 4} x2={bucketTipPxX - 12} y2={bucketTipPxY} stroke={hasBucketArmViolation ? '#ef4444' : '#f59e0b'} strokeWidth="2" />

            {/* F. Hinged Joints (Pivot circles with caps) */}
            <circle cx={bPivotPxX} cy={bPivotPxY} r="6" fill="#f59e0b" stroke="#0f172a" strokeWidth="2" />
            <circle cx={bTipPxX} cy={bTipPxY} r="5.5" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2" />
            <circle cx={aTipPxX} cy={aTipPxY} r="5" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.5" />
            <circle cx={bucketTipPxX} cy={bucketTipPxY} r="4" fill="#0284c7" stroke="#e2e8f0" strokeWidth="1" />

            {/* G. Joint and Base Violation Alerts */}
            {hasBoomArmViolation && (
              <circle
                cx={bTipPxX}
                cy={bTipPxY}
                r="18"
                fill="none"
                stroke="#f87171"
                strokeWidth="2"
                strokeDasharray="4,3"
                className="animate-pulse"
              />
            )}
            {hasBucketArmViolation && (
              <circle
                cx={aTipPxX}
                cy={aTipPxY}
                r="18"
                fill="none"
                stroke="#f87171"
                strokeWidth="2"
                strokeDasharray="4,3"
                className="animate-pulse"
              />
            )}
            {hasLeverageViolation && (
              <g className="animate-pulse">
                <rect
                  x={toPxX(1.7)}
                  y={toPxY(0.75)}
                  width="102"
                  height="26"
                  rx="8"
                  fill="none"
                  stroke="#f87171"
                  strokeWidth="2"
                  strokeDasharray="4,2"
                />
                <circle
                  cx={toPxX(0.7)}
                  cy={toPxY(0.25)}
                  r="24"
                  fill="none"
                  stroke="#f87171"
                  strokeWidth="1.5"
                  strokeDasharray="3,3"
                />
              </g>
            )}
          </g>

          {/* DYNAMIC ANNOTATION MEASURING LINES: Render coordinates depending on which cell is clicked */}
          {/* Dimension [A]: Max Digging Reach */}
          <g
            id="dim-a"
            className={`transition-opacity duration-300 cursor-pointer ${
              selectedDimension === 'A' ? 'opacity-100' : 'opacity-30 hover:opacity-80'
            }`}
            onClick={() => setSelectedDimension('A')}
          >
            <line x1={toPxX(0)} y1={toPxY(7.8)} x2={toPxX(A_m)} y2={toPxY(7.8)} stroke="#f59e0b" strokeWidth="2.5" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
            <line x1={toPxX(A_m)} y1={toPxY(7.8)} x2={toPxX(A_m)} y2={toPxY(-1)} stroke="#64748b" strokeWidth="1" strokeDasharray="2,2" />
            <line x1={toPxX(0)} y1={toPxY(7.8)} x2={toPxX(0)} y2={toPxY(-1)} stroke="#64748b" strokeWidth="1" strokeDasharray="3,3" />
            <rect x={toPxX(A_m / 2) - 40} y={toPxY(7.8) - 10} width="80" height="20" rx="4" fill="#1e293b" stroke="#f59e0b" strokeWidth="1" />
            <text x={toPxX(A_m / 2)} y={toPxY(7.8) + 4} fill="#f59e0b" fontSize="10" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
              A: {results.maxDiggingReach}
            </text>
          </g>

          {/* Dimension [A']: Reach on Ground */}
          <g
            id="dim-a-prime"
            className={`transition-opacity duration-300 cursor-pointer ${
              selectedDimension === 'A_PRIME' ? 'opacity-100' : 'opacity-30 hover:opacity-80'
            }`}
            onClick={() => setSelectedDimension('A_PRIME')}
          >
            <line x1={toPxX(0)} y1={toPxY(6.8)} x2={toPxX(results.reachOnGround / 1000)} y2={toPxY(6.8)} stroke="#f59e0b" strokeWidth="1.5" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
            <line x1={toPxX(results.reachOnGround / 1000)} y1={toPxY(6.8)} x2={toPxX(results.reachOnGround / 1000)} y2={toPxY(0)} stroke="#f59e0b" strokeWidth="1" strokeDasharray="2,2" />
            <rect x={toPxX((results.reachOnGround / 1000) / 2) - 40} y={toPxY(6.8) - 10} width="80" height="20" rx="4" fill="#1e293b" stroke="#f59e0b" strokeWidth="1" />
            <text x={toPxX((results.reachOnGround / 1000) / 2)} y={toPxY(6.8) + 4} fill="#f59e0b" fontSize="10" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
              A': {results.reachOnGround}
            </text>
          </g>

          {/* Dimension [B]: Max Digging Depth */}
          <g
            id="dim-b"
            className={`transition-opacity duration-300 cursor-pointer ${
              selectedDimension === 'B' ? 'opacity-100' : 'opacity-30 hover:opacity-80'
            }`}
            onClick={() => setSelectedDimension('B')}
          >
            <line x1={toPxX(10.2)} y1={toPxY(0)} x2={toPxX(10.2)} y2={toPxY(-B_m)} stroke="#38bdf8" strokeWidth="2.5" markerStart="url(#dim-arrow-blue-start)" markerEnd="url(#dim-arrow-blue-end)" />
            <line x1={toPxX(10.2)} y1={toPxY(-B_m)} x2={toPxX(4)} y2={toPxY(-B_m)} stroke="#38bdf8" strokeWidth="1" strokeDasharray="3,3" />
            <rect x={toPxX(10.2) + 8} y={toPxY(-B_m / 2) - 10} width="65" height="20" rx="4" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
            <text x={toPxX(10.2) + 40} y={toPxY(-B_m / 2) + 4} fill="#38bdf8" fontSize="10" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
              B: {results.maxDiggingDepth}
            </text>
          </g>

          {/* Dimension [B']: Max Digging Depth 8 Ft level */}
          <g
            id="dim-b-prime"
            className={`transition-opacity duration-300 cursor-pointer ${
              selectedDimension === 'B_PRIME' ? 'opacity-100' : 'opacity-20 hover:opacity-80'
            }`}
            onClick={() => setSelectedDimension('B_PRIME')}
          >
            <line x1={toPxX(9.2)} y1={toPxY(0)} x2={toPxX(9.2)} y2={toPxY(-results.maxDiggingDepth8Ft / 1000)} stroke="#38bdf8" strokeWidth="1.5" markerStart="url(#dim-arrow-blue-start)" markerEnd="url(#dim-arrow-blue-end)" />
            <line x1={toPxX(9.2)} y1={toPxY(-results.maxDiggingDepth8Ft / 1000)} x2={toPxX(2.44)} y2={toPxY(-results.maxDiggingDepth8Ft / 1000)} stroke="#38bdf8" strokeWidth="1" strokeDasharray="2,2" />
            <rect x={toPxX(9.2) + 8} y={toPxY(-results.maxDiggingDepth8Ft / 2000) - 10} width="70" height="20" rx="4" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
            <text x={toPxX(9.2) + 43} y={toPxY(-results.maxDiggingDepth8Ft / 2000) + 4} fill="#38bdf8" fontSize="9" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
              B': {results.maxDiggingDepth8Ft}
            </text>
          </g>

          {/* Dimension [C]: Vertical Wall digging depth */}
          <g
            id="dim-c"
            className={`transition-opacity duration-300 cursor-pointer ${
              selectedDimension === 'C' ? 'opacity-100' : 'opacity-30 hover:opacity-80'
            }`}
            onClick={() => setSelectedDimension('C')}
          >
            <line x1={toPxX(8.2)} y1={toPxY(0)} x2={toPxX(8.2)} y2={toPxY(-C_m)} stroke="#38bdf8" strokeWidth="1.5" markerStart="url(#dim-arrow-blue-start)" markerEnd="url(#dim-arrow-blue-end)" />
            <line x1={toPxX(8.2)} y1={toPxY(-C_m)} x2={toPxX(3)} y2={toPxY(-C_m)} stroke="#38bdf8" strokeWidth="1" strokeDasharray="2,2" />
            <rect x={toPxX(8.2) + 8} y={toPxY(-C_m / 2) - 10} width="65" height="20" rx="4" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
            <text x={toPxX(8.2) + 40} y={toPxY(-C_m / 2) + 4} fill="#38bdf8" fontSize="10" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
              C: {results.verticalWallDepth}
            </text>
          </g>

          {/* Dimension [D]: Max Digging Height */}
          <g
            id="dim-d"
            className={`transition-opacity duration-300 cursor-pointer ${
              selectedDimension === 'D' ? 'opacity-100' : 'opacity-30 hover:opacity-80'
            }`}
            onClick={() => setSelectedDimension('D')}
          >
            <line x1={toPxX(10.2)} y1={toPxY(0)} x2={toPxX(10.2)} y2={toPxY(D_m)} stroke="#10b981" strokeWidth="2.5" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
            <line x1={toPxX(10.2)} y1={toPxY(D_m)} x2={toPxX(5)} y2={toPxY(D_m)} stroke="#10b981" strokeWidth="1" strokeDasharray="3,3" />
            <rect x={toPxX(10.2) + 8} y={toPxY(D_m / 2) - 10} width="65" height="20" rx="4" fill="#1e293b" stroke="#10b981" strokeWidth="1" />
            <text x={toPxX(10.2) + 40} y={toPxY(D_m / 2) + 4} fill="#10b981" fontSize="10" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
              D: {results.maxDiggingHeight}
            </text>
          </g>

          {/* Dimension [E]: Max Dumping Height */}
          <g
            id="dim-e"
            className={`transition-opacity duration-300 cursor-pointer ${
              selectedDimension === 'E' ? 'opacity-100' : 'opacity-30 hover:opacity-80'
            }`}
            onClick={() => setSelectedDimension('E')}
          >
            <line x1={toPxX(9.2)} y1={toPxY(0)} x2={toPxX(9.2)} y2={toPxY(E_m)} stroke="#10b981" strokeWidth="1.5" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
            <line x1={toPxX(9.2)} y1={toPxY(E_m)} x2={toPxX(4.5)} y2={toPxY(E_m)} stroke="#10b981" strokeWidth="1" strokeDasharray="2,2" />
            <rect x={toPxX(9.2) + 8} y={toPxY(E_m / 2) - 10} width="65" height="20" rx="4" fill="#1e293b" stroke="#10b981" strokeWidth="1" />
            <text x={toPxX(9.2) + 40} y={toPxY(E_m / 2) + 4} fill="#10b981" fontSize="10" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
              E: {results.maxDumpingHeight}
            </text>
          </g>

          {/* Dimension [F]: Min Swing Radius */}
          <g
            id="dim-f"
            className={`transition-opacity duration-300 cursor-pointer ${
              selectedDimension === 'F' ? 'opacity-100' : 'opacity-30 hover:opacity-80'
            }`}
            onClick={() => setSelectedDimension('F')}
          >
            <line x1={toPxX(0)} y1={toPxY(5.8)} x2={toPxX(F_m)} y2={toPxY(5.8)} stroke="#ec4899" strokeWidth="2" markerStart="url(#arrow-start)" markerEnd="url(#arrow-end)" />
            <line x1={toPxX(F_m)} y1={toPxY(5.8)} x2={toPxX(F_m)} y2={toPxY(1)} stroke="#64748b" strokeWidth="1" strokeDasharray="2,2" />
            <rect x={toPxX(F_m / 2) - 40} y={toPxY(5.8) - 10} width="80" height="20" rx="4" fill="#1e293b" stroke="#ec4899" strokeWidth="1" />
            <text x={toPxX(F_m / 2)} y={toPxY(5.8) + 4} fill="#ec4899" fontSize="10" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
              F: {results.minSwingRadius}
            </text>
          </g>
        </svg>

        {/* Legend overlays */}
        <div className="absolute top-3 left-4 flex flex-col gap-1 p-2.5 bg-slate-900/90 border border-slate-800 rounded-lg backdrop-blur-md z-10 shadow-lg">
          <span className="text-[10px] font-bold text-slate-300 font-mono tracking-wide uppercase border-b border-slate-800 pb-1 mb-1">
            Visual Guide
          </span>
          <div className="flex items-center gap-1.5 text-[9px] font-mono text-slate-400">
            <span className="w-2.5 h-1.5 rounded-sm bg-yellow-500 block" />
            <span>Horizon Envelope (Reach)</span>
          </div>
          <div className="flex items-center gap-1.5 text-[9px] font-mono text-slate-400">
            <span className="w-2.5 h-1.5 rounded-sm bg-sky-400 block" />
            <span>Below Ground (Depth)</span>
          </div>
          <div className="flex items-center gap-1.5 text-[9px] font-mono text-slate-400">
            <span className="w-2.5 h-1.5 rounded-sm bg-emerald-400 block" />
            <span>Above Ground (Height)</span>
          </div>
        </div>

        {/* PHYSICAL GEOMETRY DIAGNOSTIC WARNING PANEL */}
        <div className="absolute top-3 right-4 max-w-[240px] flex flex-col gap-2 z-10">
          {isImpossibleGeometry ? (
            <div className="p-3 bg-red-950/95 border-2 border-red-500/80 rounded-xl shadow-2xl backdrop-blur-md text-slate-200 flex flex-col gap-2 transition-all">
              <div className="flex items-center gap-1.5 text-red-400">
                <AlertTriangle size={15} className="shrink-0 animate-pulse text-red-500" />
                <span className="font-mono text-[10px] font-extrabold uppercase tracking-widest leading-none">
                  Impossible Geometry
                </span>
              </div>
              
              <div className="flex flex-col gap-1.5 max-h-[220px] overflow-y-auto pr-0.5">
                {errors.map((err, idx) => (
                  <div key={idx} className="bg-red-500/10 border border-red-500/30 p-2 rounded-lg text-[10px] leading-relaxed">
                    <h5 className="font-bold text-red-300 font-mono text-[10.5px] mb-0.5 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                      {err.title}
                    </h5>
                    <p className="text-slate-300">{err.desc}</p>
                  </div>
                ))}
              </div>
              
              <div className="text-[8px] text-red-400/70 font-mono uppercase tracking-wider border-t border-red-900/60 pt-1.5 flex justify-between items-center">
                <span>Errors: {errors.length}</span>
                <span className="bg-red-500/20 text-red-300 px-1 py-0.5 rounded animate-pulse">CORRECTION REQD</span>
              </div>
            </div>
          ) : (
            <div className="p-2.5 bg-slate-900/95 border border-emerald-500/40 rounded-xl shadow-md backdrop-blur-md text-slate-400 flex items-start gap-2 text-[10px] transition-all">
              <ShieldCheck size={15} className="text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-mono font-bold text-emerald-400 block text-[9.5px] uppercase tracking-wide leading-none mb-1">
                  DIMENSION SANITY: OK
                </span>
                <span className="text-slate-300 leading-normal">
                  Linkage tolerances and arm combinations comply fully with safe ISO kinematic limits.
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
