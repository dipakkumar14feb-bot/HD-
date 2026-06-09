/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState } from 'react';
import { Layers, HelpCircle, HardHat, Sliders, ChevronRight } from 'lucide-react';
import { ExcavatorParams, WorkingRangeResults } from './types';
import { calculateWorkingRanges } from './utils/calculator';
import ExcelGrid from './components/ExcelGrid';
import ExcavatorVisualizer from './components/ExcavatorVisualizer';
import LiftingCapacitySheet from './components/LiftingCapacitySheet';
import FormulaHelper from './components/FormulaHelper';

export default function App() {
  // 1. Core Excavator Params state (Initialized with Hyundai R210 Smart Plus std spec)
  const [params, setParams] = useState<ExcavatorParams>({
    boomLength: 5680,       // mm
    armLength: 2400,        // mm
    bucketRadius: 1400,     // mm
    systemPressure: 330,    // bar
    armCylinderBore: 135,   // mm
    bucketCylinderBore: 120, // mm
  });

  // Selected workbook tab
  const [activeSheet, setActiveSheet] = useState<'ranges' | 'lifting'>('ranges');

  // Currently lighted dimension line annotation in visualizer
  const [selectedDimension, setSelectedDimension] = useState<string | null>(null);

  // Dynamically computed working results
  const results: WorkingRangeResults = calculateWorkingRanges(params);

  // Mechanical geometry ratio checks for visual and warning feedback
  const boomM = params.boomLength / 1000;
  const armM = params.armLength / 1000;
  const bucketM = params.bucketRadius / 1000;
  const hasBoomArmViolation = (armM / boomM) > 0.65;
  const hasBucketArmViolation = (bucketM / armM) > 0.60;
  const hasLeverageViolation = ((armM + bucketM) / boomM) > 0.90;
  const hasAnyViolation = hasBoomArmViolation || hasBucketArmViolation || hasLeverageViolation;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950" id="application-container">
      {/* Heavy Engineering Header */}
      <header className="bg-slate-900/80 border-b border-slate-800 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500 rounded-lg text-slate-950 shadow-lg shadow-amber-500/10">
              <HardHat size={22} className="stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold tracking-tight text-slate-100 uppercase sm:text-base font-mono">
                  Excavator Kinematics & Lifting Capacity Estimator
                </h1>
                <span className="bg-slate-800 border border-slate-700 text-[9px] font-bold text-slate-400 px-1.5 py-0.5 rounded uppercase font-mono">
                  BIM Engineering v1.2
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Heavy Equipment Analysis & Mechanical Working Ranges Simulator Spreadsheet
              </p>
            </div>
          </div>

          {/* Quick Stats Overlay banner */}
          <div className="hidden md:flex items-center gap-5 bg-slate-950/60 p-1.5 px-3 border border-slate-800 rounded-lg text-xs font-mono">
            <div>
              <span className="text-slate-500 text-[10px] block font-semibold">MAX REACH</span>
              <span className="text-amber-400 font-bold">{(results.maxDiggingReach / 1000).toFixed(2)} m</span>
            </div>
            <div className="w-px h-8 bg-slate-800" />
            <div>
              <span className="text-slate-500 text-[10px] block font-semibold font-mono">MAX DEPTH</span>
              <span className="text-sky-400 font-bold">{(results.maxDiggingDepth / 1000).toFixed(2)} m</span>
            </div>
            <div className="w-px h-8 bg-slate-800" />
            <div>
              <span className="text-slate-500 text-[10px] block font-semibold">BUCKET FORCE</span>
              <span className="text-emerald-400 font-bold">{results.bucketDiggingForceKg.toLocaleString()} kgf</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main body content stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 flex flex-col gap-6">
        
        {/* Navigation & Tab Selection - Excel Workbook style */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-2 flex-wrap gap-3">
          <div className="flex bg-slate-900/80 p-1 rounded-lg border border-slate-800" id="workbook-navigation">
            <button
              id="sheet-ranges-btn"
              onClick={() => setActiveSheet('ranges')}
              className={`flex items-center gap-2 px-4 py-2 font-mono text-xs rounded transition-all select-none ${
                activeSheet === 'ranges'
                  ? 'bg-amber-500 font-bold text-slate-950 shadow-md shadow-amber-500/5'
                  : 'text-slate-450 hover:text-slate-200 hover:bg-slate-850'
              }`}
            >
              <Sliders size={14} />
              <span>[Sheet 1] Working Ranges & Forces</span>
            </button>
            <button
              id="sheet-lifting-btn"
              onClick={() => setActiveSheet('lifting')}
              className={`flex items-center gap-2 px-4 py-2 font-mono text-xs rounded transition-all select-none ${
                activeSheet === 'lifting'
                  ? 'bg-sky-500 font-bold text-slate-950 shadow-md'
                  : 'text-slate-450 hover:text-slate-200 hover:bg-slate-841'
              }`}
            >
              <Layers size={14} />
              <span>[Sheet 2] Lifting Capacities Rating</span>
            </button>
          </div>

          <div className="text-[11px] text-slate-500 font-mono italic select-none">
            Selected Model: R210 Smart Plus (Standard Boom 5.68m)
          </div>
        </div>

        {/* WORKBOOK CONTAINER VIEW */}
        {activeSheet === 'ranges' ? (
          /* Ranges Simulator Sheet layout */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Col: The Microsoft Excel Spreadsheet UI (Cell grids) */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <ExcelGrid
                params={params}
                setParams={setParams}
                results={results}
                setSelectedDimension={setSelectedDimension}
              />
              <FormulaHelper />
            </div>

            {/* Right Col: Active parameter Sliders & Joint SVG simulation */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              
              {/* Dynamic visual simulator canvas */}
              <ExcavatorVisualizer
                params={params}
                results={results}
                selectedDimension={selectedDimension}
                setSelectedDimension={setSelectedDimension}
              />

              {/* Adjustable design parameters card board */}
              <div className="p-5 bg-slate-900 border border-slate-700/60 rounded-xl shadow-lg flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <Sliders size={16} className="text-amber-400" />
                    <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
                      Configuration Toolboard
                    </h3>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono tracking-tighter">
                    Tweak limits instantly
                  </span>
                </div>

                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Boom scale slider */}
                  <div className={`flex flex-col gap-1 bg-slate-950/40 p-3 rounded-lg border transition-all duration-300 ${
                    hasBoomArmViolation || hasLeverageViolation
                      ? 'border-red-500/45 shadow-lg bg-red-500/[0.02] shadow-red-500/[0.02]'
                      : 'border-slate-850'
                  }`}>
                    <div className="flex justify-between font-mono text-[11px] select-none">
                      <span className={hasBoomArmViolation || hasLeverageViolation ? 'text-red-400 font-bold' : 'text-slate-400'}>
                        Boom Length {hasBoomArmViolation || hasLeverageViolation ? '⚠️' : ''}:
                      </span>
                      <span className={hasBoomArmViolation || hasLeverageViolation ? 'text-red-400 font-bold' : 'text-amber-400 font-bold'}>
                        {params.boomLength} mm
                      </span>
                    </div>
                    <input
                      id="boom-length-slider"
                      type="range"
                      min="4500"
                      max="7000"
                      step="50"
                      value={params.boomLength}
                      onChange={(e) => setParams(prev => ({ ...prev, boomLength: parseInt(e.target.value) }))}
                      className="w-full accent-amber-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Arm scale slider */}
                  <div className={`flex flex-col gap-1 bg-slate-950/40 p-3 rounded-lg border transition-all duration-300 ${
                    hasBoomArmViolation || hasBucketArmViolation || hasLeverageViolation
                      ? 'border-red-500/45 shadow-lg bg-red-500/[0.02] shadow-red-500/[0.02]'
                      : 'border-slate-850'
                  }`}>
                    <div className="flex justify-between font-mono text-[11px] select-none">
                      <span className={hasBoomArmViolation || hasBucketArmViolation || hasLeverageViolation ? 'text-red-400 font-bold' : 'text-slate-400'}>
                        Arm Length {hasBoomArmViolation || hasBucketArmViolation || hasLeverageViolation ? '⚠️' : ''}:
                      </span>
                      <span className={hasBoomArmViolation || hasBucketArmViolation || hasLeverageViolation ? 'text-red-400 font-bold' : 'text-amber-400 font-bold'}>
                        {params.armLength} mm
                      </span>
                    </div>
                    <input
                      id="arm-length-slider"
                      type="range"
                      min="2000"
                      max="3500"
                      step="50"
                      value={params.armLength}
                      onChange={(e) => setParams(prev => ({ ...prev, armLength: parseInt(e.target.value) }))}
                      className="w-full accent-amber-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Bucket radius slider */}
                  <div className={`flex flex-col gap-1 bg-slate-950/40 p-3 rounded-lg border transition-all duration-300 ${
                    hasBucketArmViolation || hasLeverageViolation
                      ? 'border-red-500/45 shadow-lg bg-red-500/[0.02] shadow-red-500/[0.02]'
                      : 'border-slate-850'
                  }`}>
                    <div className="flex justify-between font-mono text-[11px] select-none">
                      <span className={hasBucketArmViolation || hasLeverageViolation ? 'text-red-400 font-bold' : 'text-slate-400'}>
                        Bucket Radius {hasBucketArmViolation || hasLeverageViolation ? '⚠️' : ''}:
                      </span>
                      <span className={hasBucketArmViolation || hasLeverageViolation ? 'text-red-400 font-bold' : 'text-amber-400 font-bold'}>
                        {params.bucketRadius} mm
                      </span>
                    </div>
                    <input
                      id="bucket-radius-slider"
                      type="range"
                      min="1000"
                      max="1800"
                      step="20"
                      value={params.bucketRadius}
                      onChange={(e) => setParams(prev => ({ ...prev, bucketRadius: parseInt(e.target.value) }))}
                      className="w-full accent-amber-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Hydraulic Pressure slider */}
                  <div className="flex flex-col gap-1 bg-slate-950/40 p-3 rounded-lg border border-slate-850">
                    <div className="flex justify-between font-mono text-[11px] select-none">
                      <span className="text-slate-400">Operation Pressure:</span>
                      <span className="text-emerald-400 font-bold">{params.systemPressure} bar</span>
                    </div>
                    <input
                      id="pressure-slider"
                      type="range"
                      min="250"
                      max="400"
                      step="5"
                      value={params.systemPressure}
                      onChange={(e) => setParams(prev => ({ ...prev, systemPressure: parseInt(e.target.value) }))}
                      className="w-full accent-emerald-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Arm cyl. diameter slider */}
                  <div className="flex flex-col gap-1 bg-slate-950/40 p-3 rounded-lg border border-slate-850">
                    <div className="flex justify-between font-mono text-[11px] select-none">
                      <span className="text-slate-400">Arm Cyl. Bore:</span>
                      <span className="text-sky-400 font-bold">{params.armCylinderBore} mm</span>
                    </div>
                    <input
                      id="arm-bore-slider"
                      type="range"
                      min="110"
                      max="160"
                      step="5"
                      value={params.armCylinderBore}
                      onChange={(e) => setParams(prev => ({ ...prev, armCylinderBore: parseInt(e.target.value) }))}
                      className="w-full accent-sky-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Bucket cyl. diameter slider */}
                  <div className="flex flex-col gap-1 bg-slate-950/40 p-3 rounded-lg border border-slate-850">
                    <div className="flex justify-between font-mono text-[11px] select-none">
                      <span className="text-slate-400">Bucket Cyl. Bore:</span>
                      <span className="text-sky-400 font-bold">{params.bucketCylinderBore} mm</span>
                    </div>
                    <input
                      id="bucket-bore-slider"
                      type="range"
                      min="100"
                      max="150"
                      step="5"
                      value={params.bucketCylinderBore}
                      onChange={(e) => setParams(prev => ({ ...prev, bucketCylinderBore: parseInt(e.target.value) }))}
                      className="w-full accent-sky-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 bg-slate-950/20 p-2.5 border border-slate-850 rounded leading-relaxed">
                  💡 <strong>Engineering Tip:</strong> Drag any slider above and observe how the corresponding Excel grid columns <strong>C</strong> (std Arm) and formulas update instantly. Hovering or clicking over dimension guides on the SVG layout also targets specific cell rows.
                </div>
              </div>

            </div>
          </div>
        ) : (
          /* Lifting Capacity workbook tab container */
          <LiftingCapacitySheet />
        )}

      </main>

      {/* Industrial Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-6 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 select-none">
          <div className="text-left">
            <span className="font-semibold text-slate-400 font-mono uppercase text-[10px] block mb-0.5">
              Hyundai R210 Smart Plus Civil Database
            </span>
            <span>BIM Estimator Companion • Compliant with ISO 6015 & ISO 10567 standards.</span>
          </div>
          <div className="text-right font-mono text-[10px] text-slate-650">
            © 2026 Excavation Engineering Solutions
          </div>
        </div>
      </footer>
    </div>
  );
}
