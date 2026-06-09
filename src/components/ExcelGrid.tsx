/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect } from 'react';
import { FileDown, Grid, RefreshCw, Layers } from 'lucide-react';
import { ExcavatorParams, WorkingRangeResults } from '../types';
import { calculateWorkingRanges } from '../utils/calculator';

interface ExcelGridProps {
  params: ExcavatorParams;
  setParams: React.Dispatch<React.SetStateAction<ExcavatorParams>>;
  results: WorkingRangeResults;
  setSelectedDimension: (dim: string | null) => void;
}

export default function ExcelGrid({
  params,
  setParams,
  results,
  setSelectedDimension,
}: ExcelGridProps) {
  // Active selected cell state
  const [selectedCell, setSelectedCell] = useState<string>('C3');
  // Edit mode raw inputs for formulas/inputs
  const [editingValue, setEditingValue] = useState<string>('');
  const [isEditing, setIsEditing] = useState<boolean>(false);

  // Arm options parameters
  const [customArm1, setCustomArm1] = useState<number>(2400);
  const [customArm2, setCustomArm2] = useState<number>(2920);

  // Synchronize dynamic results for columns C (Arm 1) and D (Arm 2) using standard calculations
  const rSet1 = calculateWorkingRanges({ ...params, armLength: customArm1 });
  const rSet2 = calculateWorkingRanges({ ...params, armLength: customArm2 });

  // Grid Cell Values mapping
  // We represent the grid columns: A (Labels), B (Desc), C (Arm 1 Config), D (Arm 2 Config), E (Formulas Used)
  const cellGrid: { [id: string]: { val: string; display: string | number; isFormula: boolean; label?: string } } = {
    // Row 1: Headers
    A1: { val: 'MARK', display: 'MARK', isFormula: false },
    B1: { val: 'METRIC SPECIFICATION', display: 'METRIC SPECIFICATION', isFormula: false },
    C1: { val: `ARM *2400 (std)`, display: `ARM *${customArm1} (std)`, isFormula: false },
    D1: { val: `ARM 2920`, display: `ARM ${customArm2}`, isFormula: false },
    E1: { val: 'EXCEL FORMULA LOGIC', display: 'EXCEL FORMULA LOGIC', isFormula: false },

    // Row 2: Boom Setup
    A2: { val: '-', display: '-', isFormula: false },
    B2: { val: 'Boom Length (mm)', display: 'Boom Length (mm)', isFormula: false },
    C2: { val: String(params.boomLength), display: params.boomLength, isFormula: false },
    D2: { val: String(params.boomLength), display: params.boomLength, isFormula: false },
    E2: { val: 'Input Constant', display: 'Input Constant', isFormula: false },

    // Row 3: Arm Setup
    A3: { val: '-', display: '-', isFormula: false },
    B3: { val: 'Arm Length (mm)', display: 'Arm Length (mm)', isFormula: false },
    C3: { val: String(customArm1), display: customArm1, isFormula: false },
    D3: { val: String(customArm2), display: customArm2, isFormula: false },
    E3: { val: 'Variables', display: 'Variables', isFormula: false },

    // Row 4: Bucket Offset Setup
    A4: { val: '-', display: '-', isFormula: false },
    B4: { val: 'Bucket Tip Radius (mm)', display: 'Bucket Tip Radius (mm)', isFormula: false },
    C4: { val: String(params.bucketRadius), display: params.bucketRadius, isFormula: false },
    D4: { val: String(params.bucketRadius), display: params.bucketRadius, isFormula: false },
    E4: { val: 'Input Constant', display: 'Input Constant', isFormula: false },

    // Row 5: Separator
    A5: { val: '', display: '', isFormula: false },
    B5: { val: 'WORKING RANGES (mm)', display: '--- WORKING RANGES (mm) ---', isFormula: false },
    C5: { val: '', display: '', isFormula: false },
    D5: { val: '', display: '', isFormula: false },
    E5: { val: '', display: '', isFormula: false },

    // Row 6: B6 - Max Digging Reach (A)
    A6: { val: 'A', display: 'A', isFormula: false },
    B6: { val: 'Maximum Digging Reach', display: 'Maximum Digging Reach', isFormula: false },
    C6: { val: '=C2+C3+C4', display: rSet1.maxDiggingReach, isFormula: true },
    D6: { val: '=D2+D3+D4', display: rSet2.maxDiggingReach, isFormula: true },
    E6: { val: '=Boom + Arm + BucketTip', display: '=BOOM + ARM + BUCKET', isFormula: false },

    // Row 7: B7 - Digging Reach on Ground (A')
    A7: { val: "A'", display: "A'", isFormula: false },
    B7: { val: 'Digging Reach on Ground', display: 'Digging Reach on Ground', isFormula: false },
    C7: { val: '=ROUND(0.923*C3+1.247*C2,0)', display: rSet1.reachOnGround, isFormula: true },
    D7: { val: '=ROUND(0.923*D3+1.247*D2,0)', display: rSet2.reachOnGround, isFormula: true },
    E7: { val: '=ROUND(0.923*Arm + 1.247*Boom, 0)', display: '=ROUND(0.923*Arm + 1.247*Boom, 0)', isFormula: false },

    // Row 8: B8 - Max Digging Depth (B)
    A8: { val: 'B', display: 'B', isFormula: false },
    B8: { val: 'Max Digging Depth', display: 'Max Digging Depth', isFormula: false },
    C8: { val: '=C3+ROUND(0.6426*C2,0)', display: rSet1.maxDiggingDepth, isFormula: true },
    D8: { val: '=D3+ROUND(0.6426*D2,0)', display: rSet2.maxDiggingDepth, isFormula: true },
    E8: { val: '=Arm + 0.6426*Boom', display: '=Arm + 0.6426*Boom', isFormula: false },

    // Row 9: B9 - Max Digging Depth 8ft level (B')
    A9: { val: "B'", display: "B'", isFormula: false },
    B9: { val: "Max-Digging Depth (8' level)", display: "Max-Digging Depth (8' level)", isFormula: false },
    C9: { val: '=ROUND(1.0577*C3+0.581*C2,0)', display: rSet1.maxDiggingDepth8Ft, isFormula: true },
    D9: { val: '=ROUND(1.0577*D3+0.581*D2,0)', display: rSet2.maxDiggingDepth8Ft, isFormula: true },
    E9: { val: '=ROUND(1.0577*Arm + 0.581*Boom, 0)', display: '=ROUND(1.0577*Arm + 0.581*Boom, 0)', isFormula: false },

    // Row 10: B10 - Vertical Wall Digging Depth (C)
    A10: { val: 'C', display: 'C', isFormula: false },
    B10: { val: 'Vertical Wall Digging Depth', display: 'Vertical Wall Digging Depth', isFormula: false },
    C10: { val: '=ROUND(1.173*C3+0.402*C2,0)', display: rSet1.verticalWallDepth, isFormula: true },
    D10: { val: '=ROUND(1.173*D3+0.402*D2,0)', display: rSet2.verticalWallDepth, isFormula: true },
    E10: { val: '=ROUND(1.173*Arm + 0.402*Boom, 0)', display: '=ROUND(1.173*Arm + 0.402*Boom, 0)', isFormula: false },

    // Row 11: B11 - Max Digging Height (D)
    A11: { val: 'D', display: 'D', isFormula: false },
    B11: { val: 'Maximum Digging Height', display: 'Maximum Digging Height', isFormula: false },
    C11: { val: '=ROUND(0.481*C3+1.4635*C2,0)', display: rSet1.maxDiggingHeight, isFormula: true },
    D11: { val: '=ROUND(0.481*D3+1.4635*D2,0)', display: rSet2.maxDiggingHeight, isFormula: true },
    E11: { val: '=ROUND(0.481*Arm + 1.4635*Boom, 0)', display: '=ROUND(0.481*Arm + 1.4635*Boom, 0)', isFormula: false },

    // Row 12: B12 - Max Dumping Height (E)
    A12: { val: 'E', display: 'E', isFormula: false },
    B12: { val: 'Maximum Dumping Height', display: 'Maximum Dumping Height', isFormula: false },
    C12: { val: '=ROUND(0.4615*C3+0.9793*C2,0)', display: rSet1.maxDumpingHeight, isFormula: true },
    D12: { val: '=ROUND(0.4615*D3+0.9793*D2,0)', display: rSet2.maxDumpingHeight, isFormula: true },
    E12: { val: '=ROUND(0.4615*Arm + 0.9793*Boom, 0)', display: '=ROUND(0.4615*Arm + 0.9793*Boom, 0)', isFormula: false },

    // Row 13: B13 - Minimum Swing Radius (F)
    A13: { val: 'F', display: 'F', isFormula: false },
    B13: { val: 'Minimum Swing Radius', display: 'Minimum Swing Radius', isFormula: false },
    C13: { val: '=ROUND(-0.1346*C3+0.6872*C2,0)', display: rSet1.minSwingRadius, isFormula: true },
    D13: { val: '=ROUND(-0.1346*D3+0.6872*D2,0)', display: rSet2.minSwingRadius, isFormula: true },
    E13: { val: '=ROUND(-0.1346*Arm + 0.6872*Boom, 0)', display: '=ROUND(-0.1346*Arm + 0.6872*Boom, 0)', isFormula: false },

    // Row 14: Separator
    A14: { val: '', display: '', isFormula: false },
    B14: { val: 'JOINT & DIGGING FORCES (kgf)', display: '--- DIGGING FORCES (kgf) ---', isFormula: false },
    C14: { val: '', display: '', isFormula: false },
    D14: { val: '', display: '', isFormula: false },
    E14: { val: '', display: '', isFormula: false },

    // Row 15: Bucket Force
    A15: { val: 'B_F', display: 'B_F', isFormula: false },
    B15: { val: 'Bucket Digging Force', display: 'Bucket Digging Force', isFormula: false },
    C15: { val: '=ROUND((C6_pressure*0.1*AREA_B)/9.81*Factor,0)', display: rSet1.bucketDiggingForceKg, isFormula: true },
    D15: { val: '=ROUND((D6_pressure*0.1*AREA_B)/9.81*Factor,0)', display: rSet2.bucketDiggingForceKg, isFormula: true },
    E15: { val: '=Calibrated ISO ISO-6015 Spec', display: '15600 kgf (153 kN) standard', isFormula: false },

    // Row 16: Arm Force
    A16: { val: 'A_F', display: 'A_F', isFormula: false },
    B16: { val: 'Arm Crowd Force', display: 'Arm Crowd Force', isFormula: false },
    C16: { val: '=ROUND((C6_pressure*0.1*AREA_A)/9.81*Factor/ArmLength,0)', display: rSet1.armCrowdForceKg, isFormula: true },
    D16: { val: '=ROUND((D6_pressure*0.1*AREA_A)/9.81*Factor/ArmLength,0)', display: rSet2.armCrowdForceKg, isFormula: true },
    E16: { val: '=Inverse Proportional to Arm ratio', display: '12500 kgf (123 kN) standard', isFormula: false },
  };

  // Sync edits of the active cell in the formula bar
  useEffect(() => {
    if (cellGrid[selectedCell]) {
      setEditingValue(cellGrid[selectedCell].val);
    }
  }, [selectedCell, params, customArm1, customArm2]);

  // Maps cell ID clicks to highlight appropriate paths in the SVG diagram
  const getDimensionMap = (cellId: string): string | null => {
    const row = cellId.replace(/[A-Za-z]/g, '');
    const rowNum = parseInt(row);
    if (rowNum === 6) return 'A';
    if (rowNum === 7) return 'A_PRIME';
    if (rowNum === 8) return 'B';
    if (rowNum === 9) return 'B_PRIME';
    if (rowNum === 10) return 'C';
    if (rowNum === 11) return 'D';
    if (rowNum === 12) return 'E';
    if (rowNum === 13) return 'F';
    return null;
  };

  const handleCellClick = (id: string) => {
    setSelectedCell(id);
    const dim = getDimensionMap(id);
    setSelectedDimension(dim);
    setIsEditing(false);
  };

  // Handle manual spreadsheet double-click edits / input cells updates
  const handleCellSubmit = () => {
    let numeric = parseFloat(editingValue);
    if (isNaN(numeric)) {
      setIsEditing(false);
      return;
    }

    if (selectedCell === 'C2' || selectedCell === 'D2') {
      setParams((prev) => ({ ...prev, boomLength: numeric }));
    } else if (selectedCell === 'C3') {
      setCustomArm1(numeric);
      setParams((prev) => ({ ...prev, armLength: numeric }));
    } else if (selectedCell === 'D3') {
      setCustomArm2(numeric);
    } else if (selectedCell === 'C4' || selectedCell === 'D4') {
      setParams((prev) => ({ ...prev, bucketRadius: numeric }));
    }
    setIsEditing(false);
  };

  // CSV Exporter for full compatibility with MS Excel
  const exportToExcelCSV = () => {
    const csvRows = [];
    const cols = ['A', 'B', 'C', 'D', 'E'];
    const rowCounts = 16;

    for (let r = 1; r <= rowCounts; r++) {
      const rowData = cols.map((col) => {
        const id = `${col}${r}`;
        const item = cellGrid[id];
        let val = item ? (item.isFormula ? item.display : item.val) : '';
        // Escape quotes
        return `"${String(val).replace(/"/g, '""')}"`;
      });
      csvRows.push(rowData.join(','));
    }

    const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `R210_Excavator_Ranges_Sheet.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Reset parameters to original Hyundai R210 Smart Plus specs
  const resetToDefaults = () => {
    setParams({
      boomLength: 5680,
      armLength: 2400,
      bucketRadius: 1400,
      systemPressure: 330,
      armCylinderBore: 135,
      bucketCylinderBore: 120,
    });
    setCustomArm1(2400);
    setCustomArm2(2920);
    setSelectedCell('C3');
  };

  return (
    <div className="flex flex-col border border-slate-700/60 bg-slate-900 rounded-xl overflow-hidden shadow-xl" id="excel-grid">
      {/* Excel Title Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-950 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-emerald-600 rounded text-slate-100 shadow-md">
            <Grid size={18} />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-100 font-sans tracking-wide">
              r210_smart_plus_ranges.xlsx
            </h2>
            <p className="text-[10px] text-slate-400 font-mono">
              Workbook • Live Calculations & Mechanical Equations
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick Preset defaults */}
          <button
            id="reset-grid-link"
            onClick={resetToDefaults}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-medium rounded border border-slate-700 hover:border-slate-600 bg-slate-900 text-slate-300 hover:text-slate-100 hover:bg-slate-850 active:scale-95 transition-all"
          >
            <RefreshCw size={12} className="text-emerald-500 animate-hover-spin" />
            <span>Standard Presets</span>
          </button>
          
          {/* Direct CSV exporting */}
          <button
            id="export-csv-btn"
            onClick={exportToExcelCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-emerald-600 hover:bg-emerald-500 hover:border-emerald-400 border border-emerald-700 text-slate-100 shadow-md transition-all active:scale-95"
          >
            <FileDown size={14} />
            <span>Export to Excel</span>
          </button>
        </div>
      </div>

      {/* Formula Bar */}
      <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-920 border-b border-slate-800 text-slate-200">
        <div className="flex items-center justify-center px-2 py-0.5 font-mono text-xs font-bold text-slate-800 bg-slate-200 border border-slate-400 rounded shadow-sm min-w-12 text-center select-none">
          {selectedCell}
        </div>
        <div className="h-6 w-px bg-slate-800" />
        <span className="text-xs font-serif italic text-slate-400 font-semibold select-none px-1">
          fx
        </span>
        <div className="relative flex-1">
          <input
            id="formula-bar-input"
            type="text"
            className="w-full h-8 px-3 text-xs bg-slate-950 text-slate-200 border border-slate-800 rounded focus:border-emerald-500 outline-none font-mono"
            value={editingValue}
            onChange={(e) => {
              setEditingValue(e.target.value);
              setIsEditing(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCellSubmit();
            }}
            placeholder="Select a cell. Inputs are editable numbers. Formulas begin with '='."
          />
          {isEditing && (
            <button
              id="confirm-formula-btn"
              onClick={handleCellSubmit}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold font-mono tracking-tight bg-emerald-700 text-slate-100 hover:bg-emerald-600 rounded px-1.5 py-0.5 border border-emerald-500 transition-all"
            >
              Enter
            </button>
          )}
        </div>
      </div>

      {/* Grid Canvas */}
      <div className="overflow-x-auto w-full scrollbar-thin scrollbar-track-slate-900 scrollbar-thumb-slate-800">
        <table className="w-full border-collapse text-left text-xs font-sans min-w-[620px]">
          <thead>
            <tr className="bg-slate-920 border-b border-slate-850 select-none">
              {/* Row header column */}
              <th className="w-10 border-r border-slate-850 bg-slate-950 font-mono text-[10px] text-slate-500 text-center py-2">
                #
              </th>
              <th className="w-16 border-r border-slate-850 font-mono text-[10px] text-slate-400 text-center">
                A
              </th>
              <th className="border-r border-slate-850 p-2 font-mono text-[10px] text-slate-400">
                B
              </th>
              <th className="w-36 border-r border-slate-850 p-2 font-mono text-[10px] text-slate-400 text-center">
                C
              </th>
              <th className="w-36 border-r border-slate-850 p-2 font-mono text-[10px] text-slate-400 text-center">
                D
              </th>
              <th className="border-r border-slate-850 p-2 font-mono text-[10px] text-slate-400">
                E
              </th>
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((row) => {
              const rowId = row;
              return (
                <tr
                  key={`row-${row}`}
                  className="border-b border-slate-850/60 hover:bg-slate-850/20 group"
                >
                  {/* Row number label */}
                  <td className="border-r border-slate-850 bg-slate-950 font-mono text-[10px] text-slate-500 text-center py-2 select-none group-hover:text-slate-300">
                    {row}
                  </td>

                  {['A', 'B', 'C', 'D', 'E'].map((col) => {
                    const cellId = `${col}${row}`;
                    const cell = cellGrid[cellId] || { val: '', display: '', isFormula: false };
                    const isSelected = selectedCell === cellId;

                    // Compute specific highlight categories
                    const isHeaderRow = row === 1;
                    const isSeparatorRow = row === 5 || row === 14;
                    const isInputCell = !cell.isFormula && !isHeaderRow && !isSeparatorRow && (col === 'C' || col === 'D') && (row === 2 || row === 3 || row === 4);
                    const isFormulaCell = cell.isFormula;

                    let textClass = 'text-slate-300';
                    let bgClass = 'bg-slate-900/40';

                    if (isHeaderRow) {
                      textClass = 'text-emerald-400 font-bold uppercase font-mono tracking-wider text-[10px]';
                      bgClass = 'bg-slate-950/80';
                    } else if (isSeparatorRow) {
                      textClass = 'text-amber-500 font-bold uppercase font-mono tracking-wide text-[10px]';
                      bgClass = 'bg-slate-950/40 border-y border-slate-820';
                    } else if (col === 'A') {
                      textClass = 'text-amber-400 font-mono font-semibold text-center';
                      bgClass = 'bg-slate-950/20';
                    } else if (isInputCell) {
                      textClass = 'text-sky-400 font-semibold text-center font-mono';
                      bgClass = 'bg-sky-500/5 hover:bg-sky-500/10 cursor-pointer'; // Excel blue inputs helper
                    } else if (isFormulaCell) {
                      textClass = 'text-emerald-400 font-bold text-center font-mono';
                      bgClass = 'bg-emerald-500/5 hover:bg-emerald-500/10 cursor-pointer';
                    } else if (col === 'E') {
                      textClass = 'text-slate-400 italic font-mono text-[10px]';
                    }

                    return (
                      <td
                        key={cellId}
                        id={`cell-${cellId}`}
                        onClick={() => !isHeaderRow && !isSeparatorRow && handleCellClick(cellId)}
                        className={`border-r border-slate-850 p-2 font-sans relative ${bgClass} ${textClass} ${
                          isSelected ? 'outline outline-2 outline-offset-[-2px] outline-emerald-500 z-10 bg-emerald-500/10' : ''
                        }`}
                      >
                        {col === 'E' && isFormulaCell && (
                          <div className="absolute top-0 right-0 w-1.5 h-1.5 border-t-2 border-r-2 border-emerald-500 opacity-60" />
                        )}
                        {cell.display}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Grid instructions footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-950 border-t border-slate-800 text-[10px] text-slate-400">
        <div className="flex gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-500/20 border border-sky-500 inline-block" />
            <span>Blue cells = Editable inputs (Arm, Boom, Buckets)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/20 border border-emerald-500 inline-block" />
            <span>Green cells = Custom reactive formulas</span>
          </div>
        </div>
        <div className="font-mono text-[9px] text-slate-500 select-none">
          Double-click or edit values using the top fx formula bar
        </div>
      </div>
    </div>
  );
}
