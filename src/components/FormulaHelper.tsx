/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import { Info, HelpCircle, Activity, Heart, Award } from 'lucide-react';

export default function FormulaHelper() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5" id="formula-helper">
      {/* Box 1: Digging Forces Physics */}
      <div className="p-5 bg-slate-900 border border-slate-705/30 rounded-xl shadow-md flex flex-col gap-3">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          <Activity size={16} className="text-sky-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-100 font-mono">
            How Digging Forces Are Modeled
          </h3>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed font-sans">
          Excavator force capabilities are determined by system operating pressures, hydraulic cylinder bores, and joint levers.
        </p>

        <div className="space-y-3 font-mono text-[11px] bg-slate-950/40 p-3.5 border border-slate-850 rounded-lg text-slate-300">
          <div>
            <span className="text-sky-400 font-bold block mb-0.5">Bucket Digging Force (ISO 6015)</span>
            <div className="text-[10px] text-slate-450 bg-slate-950 p-1 border border-slate-900 rounded mb-1">
              F_bucket = (P_sys * Area_cyl * Linkage_Lever) / 9.81
            </div>
            <span className="text-slate-400 text-[10px] leading-relaxed block">
              Where linkage leverage (Factor = 0.4098) accounts for the multi-bar linkage kinematics rotating the bucket.
            </span>
          </div>

          <div className="border-t border-slate-850 pt-2">
            <span className="text-sky-450 font-bold block mb-0.5">Arm Crowd Force (ISO 6015)</span>
            <div className="text-[10px] text-slate-450 bg-slate-950 p-1 border border-slate-900 rounded mb-1 font-mono">
              F_arm = (P_sys * Area_cyl) / 9.81 * (L_mech / L_arm)
            </div>
            <span className="text-slate-400 text-[10px] leading-relaxed block">
              Under mechanical leverage, Arm Force decreases exponentially as Arm Length increases (inversely proportional)!
            </span>
          </div>
        </div>
      </div>

      {/* Box 2: Working Ranges Geometry */}
      <div className="p-5 bg-slate-900 border border-slate-705/30 rounded-xl shadow-md flex flex-col gap-3">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          <HelpCircle size={16} className="text-amber-500" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-100 font-mono">
            Working Ranges Linear Regressions
          </h3>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">
          The working ranges bounds are calculated via mechanical jointer trig transformations. When modifying individual lengths, the calculations adjust based on:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] font-mono text-slate-400">
          <div className="bg-slate-950/40 p-2 border border-slate-850/60 rounded">
            <span className="font-bold text-amber-500 block">Reach A</span>
            <span>= Boom + Arm + Bucket</span>
          </div>
          <div className="bg-slate-950/40 p-2 border border-slate-850/60 rounded">
            <span className="font-bold text-amber-500 block">Depth B</span>
            <span>= Arm + 0.6426 * Boom</span>
          </div>
          <div className="bg-slate-950/45 p-2 border border-slate-850/60 rounded">
            <span className="font-bold text-amber-550 block">Wall Depth C</span>
            <span>= 1.173 * Arm + 0.402 * Boom</span>
          </div>
          <div className="bg-slate-950/45 p-2 border border-slate-850/60 rounded">
            <span className="font-bold text-emerald-500 block">Height D</span>
            <span>= 0.481 * Arm + 1.4635 * Boom</span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[10px] bg-sky-950/45 border border-sky-900 text-sky-400 p-2.5 rounded-lg mt-1 font-sans">
          <Info size={14} className="flex-shrink-0" />
          <p>
            Standard excavator specifications match standard ISO guidelines, ensuring highly accurate estimates for civil projects.
          </p>
        </div>
      </div>
    </div>
  );
}
