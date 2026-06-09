/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState } from 'react';
import { Anchor, ShieldAlert, ArrowUpRight, Scale, Search, FileSpreadsheet } from 'lucide-react';
import { LIFTING_CAPACITY_DATA, lookupLiftingCapacity } from '../utils/calculator';

export default function LiftingCapacitySheet() {
  // Safe Working Load Calculator state
  const [queryHeight, setQueryHeight] = useState<number>(3.0);
  const [queryRadius, setQueryRadius] = useState<number>(4.5);
  const [overSideMode, setOverSideMode] = useState<boolean>(false);

  // Perform calculation
  const lookupResult = lookupLiftingCapacity(queryHeight, queryRadius, overSideMode);

  return (
    <div className="flex flex-col gap-6" id="lifting-capacity-sheet">
      {/* 1. Interactive Interpolation Query Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-5 bg-slate-900 border border-slate-700/60 rounded-xl shadow-lg">
        {/* Left column: Controls and Sliders */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            <div className="p-1 px-1.5 bg-sky-600 rounded text-sky-100 shadow">
              <Search size={14} />
            </div>
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
              Interactive Lifting Estimator (Bilinear Hook Interpolator)
            </h3>
          </div>

          <p className="text-xs text-slate-400">
            Select a custom lift height and horizontal load radius. The calculator performs bi-linear mathematical interpolation between the surrounding grid coordinates of the R210 Smart Plus database.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Height slider */}
            <div className="flex flex-col gap-1.5 bg-slate-950/40 p-3 rounded-lg border border-slate-850">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-slate-400">Lift Point Height (m):</span>
                <span className="text-sky-400 font-bold bg-sky-950 px-1.5 py-0.5 rounded border border-sky-900 leading-none">
                  {queryHeight.toFixed(1)} m ({Math.round(queryHeight * 3.28084)} ft)
                </span>
              </div>
              <input
                id="height-query-slider"
                type="range"
                min="-4.5"
                max="7.5"
                step="0.1"
                value={queryHeight}
                onChange={(e) => setQueryHeight(parseFloat(e.target.value))}
                className="w-full accent-sky-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                <span>-4.5m (Deep Pit)</span>
                <span>7.5m (Max Reach)</span>
              </div>
            </div>

            {/* Radius slider */}
            <div className="flex flex-col gap-1.5 bg-slate-950/40 p-3 rounded-lg border border-slate-850">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-slate-400">Load Radius distance (m):</span>
                <span className="text-sky-400 font-bold bg-sky-950 px-1.5 py-0.5 rounded border border-sky-900 leading-none">
                  {queryRadius.toFixed(1)} m ({Math.round(queryRadius * 3.28084)} ft)
                </span>
              </div>
              <input
                id="radius-query-slider"
                type="range"
                min="1.5"
                max="8.2"
                step="0.1"
                value={queryRadius}
                onChange={(e) => setQueryRadius(parseFloat(e.target.value))}
                className="w-full accent-sky-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                <span>1.5m (Close in)</span>
                <span>8.2m (Limit)</span>
              </div>
            </div>
          </div>

          {/* Orientation switch */}
          <div className="flex items-center justify-between p-3 bg-slate-950/40 rounded-lg border border-slate-850">
            <div>
              <span className="text-xs font-semibold text-slate-300 block">Slewing Lift Orientation</span>
              <span className="text-[10px] text-slate-500">
                Over-front provides highest stability. Over-side is limited by tipping threshold.
              </span>
            </div>
            <div className="flex bg-slate-900 rounded p-1 border border-slate-800 gap-1 select-none">
              <button
                id="orientation-front-btn"
                onClick={() => setOverSideMode(false)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[11px] font-mono tracking-tight transition-all ${
                  !overSideMode
                    ? 'bg-sky-600 font-semibold text-slate-100 shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Anchor size={11} />
                <span>Over-Front</span>
              </button>
              <button
                id="orientation-side-btn"
                onClick={() => setOverSideMode(true)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[11px] font-mono tracking-tight transition-all ${
                  overSideMode
                    ? 'bg-amber-600 font-semibold text-slate-100 shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Scale size={11} />
                <span>Over-Side</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right column: Beautiful Result Card */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-gradient-to-br from-slate-950 to-slate-920 border border-slate-800 p-5 rounded-lg">
          <div>
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-mono text-slate-400 tracking-wider uppercase">
                Safe Working Load (SWL)
              </span>
              <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider ${
                lookupResult.warning
                  ? 'bg-rose-950/80 border border-rose-900 text-rose-400'
                  : lookupResult.hydrated
                  ? 'bg-sky-950/80 border border-sky-900 text-sky-400'
                  : 'bg-emerald-950/80 border border-emerald-900 text-emerald-400'
              }`}>
                {lookupResult.warning ? 'Out of Limit' : lookupResult.hydrated ? 'Hydraulics Maxed' : 'Tipping Limited'}
              </span>
            </div>

            {lookupResult.warning ? (
              <div className="flex flex-col gap-2 items-center justify-center py-6 text-center">
                <ShieldAlert size={28} className="text-rose-500 animate-pulse" />
                <span className="text-xs text-rose-400 font-medium font-mono leading-relaxed">
                  {lookupResult.warning}
                </span>
                <span className="text-[10px] text-slate-500 max-w-xs leading-relaxed">
                  Avoid operations outside physical envelope to ensure safety and prevent structural failures.
                </span>
              </div>
            ) : (
              <div className="flex flex-col gap-3 py-1" id="swl-result-display">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-emerald-400 font-mono tracking-tight">
                    {lookupResult.kg.toLocaleString()}
                  </span>
                  <span className="text-sm font-semibold text-emerald-500 font-mono">kg</span>
                </div>
                <div className="text-xs text-slate-400 font-mono border-t border-slate-850 pt-2 flex justify-between">
                  <span>Equiv. Weight:</span>
                  <span className="text-slate-200 font-bold">{lookupResult.lb.toLocaleString()} lbs</span>
                </div>
                <div className="text-[10px] text-slate-500 leading-relaxed font-sans bg-slate-950/60 p-2 border border-slate-850 rounded">
                  {lookupResult.hydrated ? (
                    <span>
                      🔧 *Capacity restricted by **hydraulic cylinder performance** rather than tipping limit (complies with ISO 10567).
                    </span>
                  ) : (
                    <span>
                      ⚠️ Capacity restricted by **machine tipping leverage safety limit**. Structural/Tipping ratio complies with Hyundai safety standard margins.
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="text-[9px] text-slate-500 font-mono border-t border-slate-850 pt-3 flex justify-between select-none">
            <span>R210 Smart Plus configuration</span>
            <span>v1.0 Standard Database</span>
          </div>
        </div>
      </div>

      {/* 2. Interactive Spreadsheet view of the entire matrix */}
      <div className="flex flex-col border border-slate-700/60 bg-slate-900 rounded-xl overflow-hidden shadow-xl">
        <div className="flex items-center gap-3 px-4 py-3 bg-slate-950 border-b border-slate-800">
          <div className="p-1 px-1.5 bg-amber-600 rounded text-slate-100 shadow">
            <FileSpreadsheet size={16} />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-100 uppercase tracking-wider">
              Lifting Capacity Rating Matrix (R210 Smart Plus)
            </h3>
            <p className="text-[10px] text-slate-500 font-mono">
              Boom: 5.68m (18'8") • Arm: 2.4m (7'10") • Bucket: 0.92m³ • Shoe: 600mm • Counterweight: 3800kg
            </p>
          </div>
        </div>

        <div className="overflow-x-auto w-full scrollbar-thin scrollbar-track-slate-900 scrollbar-thumb-slate-800">
          <table className="w-full text-center border-collapse text-[10px] font-sans min-w-[840px]">
            <thead>
              <tr className="bg-slate-920 border-b border-slate-800 select-none">
                <th rowSpan={2} className="border-r border-slate-800 p-2.5 text-center text-xs font-mono font-bold text-slate-300 min-w-[110px]">
                  Lift-point Height (m / ft)
                </th>
                {/* Radial headers */}
                <th colSpan={2} className="border-r border-slate-800 p-1.5 font-bold text-slate-200 bg-slate-950/20">
                  1.5 m (5.0 ft)
                </th>
                <th colSpan={2} className="border-r border-slate-800 p-1.5 font-bold text-slate-200 bg-slate-950/20">
                  3.0 m (9.8 ft)
                </th>
                <th colSpan={2} className="border-r border-slate-800 p-1.5 font-bold text-slate-200 bg-slate-950/20">
                  4.5 m (14.8 ft)
                </th>
                <th colSpan={2} className="border-r border-slate-800 p-1.5 font-bold text-slate-200 bg-slate-950/20">
                  6.0 m (19.7 ft)
                </th>
                <th colSpan={2} className="border-r border-slate-800 p-1.5 font-bold text-slate-200 bg-slate-950/20">
                  7.5 m (24.6 ft)
                </th>
                <th colSpan={2} className="p-1.5 font-extrabold text-amber-400 bg-amber-950/10">
                  At Max Reach
                </th>
              </tr>
              <tr className="bg-slate-950/80 border-b border-slate-800 font-mono text-[9px] text-slate-400 select-none">
                {/* Under each radius, we split into Front (over-front) and Side (over-side) */}
                <th className="border-r border-slate-800 py-1 font-semibold text-emerald-400">Over-Front</th>
                <th className="border-r border-slate-800 py-1 font-semibold text-amber-400">Over-Side</th>
                <th className="border-r border-slate-800 py-1 font-semibold text-emerald-400">Over-Front</th>
                <th className="border-r border-slate-800 py-1 font-semibold text-amber-400">Over-Side</th>
                <th className="border-r border-slate-800 py-1 font-semibold text-emerald-400">Over-Front</th>
                <th className="border-r border-slate-800 py-1 font-semibold text-amber-400">Over-Side</th>
                <th className="border-r border-slate-800 py-1 font-semibold text-emerald-400">Over-Front</th>
                <th className="border-r border-slate-800 py-1 font-semibold text-amber-400">Over-Side</th>
                <th className="border-r border-slate-800 py-1 font-semibold text-emerald-400">Over-Front</th>
                <th className="border-r border-slate-800 py-1 font-semibold text-amber-400">Over-Side</th>
                <th className="border-r border-slate-800 py-1 font-semibold text-emerald-400">Over-Front</th>
                <th className="py-1 font-semibold text-amber-400">Over-Side</th>
              </tr>
            </thead>
            <tbody>
              {LIFTING_CAPACITY_DATA.map((row, rIndex) => {
                const ftLabel = Math.round(row.height * 3.28084);
                // Extract any reach properties (which is a decimal radius key other than 1.5, 3, 4.5, 6, 7.5)
                const maxReachKey = Object.keys(row.capacities)
                  .map(Number)
                  .find(r => r !== 1.5 && r !== 3.0 && r !== 4.5 && r !== 6.0 && r !== 7.5 && r > 0);

                const maxReachLabel = maxReachKey ? `${maxReachKey.toFixed(2)}m` : '-';

                return (
                  <tr
                    key={`lift-row-${row.height}`}
                    className="border-b border-slate-850 hover:bg-slate-850/40"
                  >
                    {/* Height Column */}
                    <td className="border-r border-slate-800 p-2.5 font-mono font-bold text-slate-300 bg-slate-950/20 text-left select-none">
                      <div className="flex justify-between items-baseline px-1">
                        <span className="text-emerald-400 font-semibold">{row.height.toFixed(1)}m</span>
                        <span className="text-slate-500 font-normal text-[9px]">({ftLabel}ft)</span>
                      </div>
                    </td>

                    {/* Radial cells mapping */}
                    {[1.5, 3.0, 4.5, 6.0, 7.5].map((rad) => {
                      const data = row.capacities[rad];
                      const isEmpty = !data || (data.front.kg === 0 && data.side.kg === 0);

                      if (isEmpty) {
                        return (
                          <React.Fragment key={`cell-${row.height}-${rad}`}>
                            <td className="border-r border-slate-850 bg-slate-950/10 text-slate-600">-</td>
                            <td className="border-r border-slate-800 bg-slate-950/10 text-slate-600">-</td>
                          </React.Fragment>
                        );
                      }

                      return (
                        <React.Fragment key={`cell-${row.height}-${rad}`}>
                          {/* Over-front */}
                          <td className="border-r border-slate-850 p-2 text-slate-200 font-mono font-medium">
                            <span className={data.front.hydrated ? 'text-sky-400 font-semibold' : ''}>
                              {data.front.hydrated ? '*' : ''}
                              {data.front.kg}
                            </span>
                            <div className="text-[9px] text-slate-500 font-normal leading-none mt-0.5">
                              {data.front.lb}
                            </div>
                          </td>
                          {/* Over-side */}
                          <td className="border-r border-slate-800 p-2 text-slate-300 font-mono">
                            <span className={data.side.hydrated ? 'text-sky-400 font-semibold' : ''}>
                              {data.side.hydrated ? '*' : ''}
                              {data.side.kg}
                            </span>
                            <div className="text-[9px] text-slate-500 font-normal leading-none mt-0.5">
                              {data.side.lb}
                            </div>
                          </td>
                        </React.Fragment>
                      );
                    })}

                    {/* Max Reach Column */}
                    {maxReachKey ? (
                      <React.Fragment key="max-reach-cells">
                        {/* Over-front */}
                        <td className="border-r border-slate-850 p-2 bg-amber-500/5 text-amber-300 font-mono font-medium">
                          <span className={row.capacities[maxReachKey].front.hydrated ? 'text-sky-400' : ''}>
                            {row.capacities[maxReachKey].front.hydrated ? '*' : ''}
                            {row.capacities[maxReachKey].front.kg}
                          </span>
                          <div className="text-[9px] text-amber-500/60 font-semibold mt-0.5 leading-none">
                            {row.capacities[maxReachKey].front.lb}
                          </div>
                          <span className="text-[8px] font-bold text-slate-400 font-sans block bg-slate-800/80 px-1 py-0.5 rounded border border-slate-700/60 mt-1 max-w-[50px] mx-auto">
                            {maxReachLabel}
                          </span>
                        </td>
                        {/* Over-side */}
                        <td className="p-2 bg-amber-500/5 text-amber-400 font-mono">
                          <span className={row.capacities[maxReachKey].side.hydrated ? 'text-sky-400' : ''}>
                            {row.capacities[maxReachKey].side.hydrated ? '*' : ''}
                            {row.capacities[maxReachKey].side.kg}
                          </span>
                          <div className="text-[9px] text-amber-500/60 mt-0.5 leading-none">
                            {row.capacities[maxReachKey].side.lb}
                          </div>
                          <span className="text-[8px] font-bold text-slate-400 font-sans block bg-slate-800/80 px-1 py-0.5 rounded border border-slate-700/60 mt-1 max-w-[50px] mx-auto">
                            {maxReachLabel}
                          </span>
                        </td>
                      </React.Fragment>
                    ) : (
                      <React.Fragment key="max-reach-cells-empty">
                        <td className="border-r border-slate-850 bg-slate-950/10 text-slate-650">-</td>
                        <td className="bg-slate-950/10 text-slate-650">-</td>
                      </React.Fragment>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Lifting Instructions and Legends footer */}
        <div className="px-4 py-3 bg-slate-950 border-t border-slate-800 flex flex-wrap justify-between items-center gap-3 text-[10px] text-slate-400">
          <div className="flex gap-4">
            <span className="text-sky-400 font-semibold">
              * Note: Rating limited by hydraulic cylinders rather than tipping leverage limit.
            </span>
            <span className="text-slate-450 font-medium">
              SWL Ratings fully comply with ISO 10567 excavator lift capacity definitions.
            </span>
          </div>
          <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded">
            <ArrowUpRight size={10} className="text-amber-400 animate-pulse" />
            <span className="font-mono text-slate-300">Over-Front provides ~15% higher capacity margins</span>
          </div>
        </div>
      </div>
    </div>
  );
}
