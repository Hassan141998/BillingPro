"use client";

import { useState } from "react";
import { UnitOption, MEDICAL_UNITS, WEIGHT_UNITS, LIQUID_UNITS, RESTAURANT_UNITS, PIECE_UNITS } from "@/types";
import { formatCurrency } from "@/lib/utils";

interface UnitSelectorProps {
  unitType: string;
  basePrice: number;
  pricePerKg?: number | null;
  onSelect: (unit: UnitOption) => void;
}

export default function UnitSelector({ unitType, basePrice, pricePerKg, onSelect }: UnitSelectorProps) {
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const [customValue, setCustomValue] = useState("");

  const units =
    unitType === "TABLET" ? MEDICAL_UNITS :
    unitType === "WEIGHT" ? WEIGHT_UNITS :
    unitType === "LITRE" ? LIQUID_UNITS :
    unitType === "PLATE" ? RESTAURANT_UNITS :
    PIECE_UNITS;

  const priceBase = (unitType === "WEIGHT" || unitType === "LITRE") ? (pricePerKg || basePrice) : basePrice;

  const handleSelect = (unit: UnitOption) => {
    setSelectedLabel(unit.label);
    if (unit.label !== "Custom") {
      onSelect(unit);
    }
  };

  const handleCustomAdd = () => {
    const val = parseFloat(customValue);
    if (!val || val <= 0) return;
    const suffix = unitType === "LITRE" ? "L" : "kg";
    onSelect({ label: `${val}${suffix}`, multiplier: val, description: `Custom ${val}${suffix}` });
    setCustomValue("");
    setSelectedLabel(null);
  };

  return (
    <div className="mt-2">
      <div className="flex flex-wrap gap-1.5">
        {units.map(unit => {
          const price = unit.multiplier > 0 ? priceBase * unit.multiplier : priceBase;
          const isSelected = selectedLabel === unit.label;
          return (
            <button key={unit.label} onClick={() => handleSelect(unit)}
              className={`px-3 py-1.5 rounded text-xs font-medium border transition-all ${isSelected ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-700 border-gray-200 hover:border-blue-400 hover:text-blue-600"}`}>
              {unit.label}
              {unit.label !== "Custom" && unit.multiplier > 0 && (
                <span className={`ml-1 ${isSelected ? "text-blue-100" : "text-gray-400"}`}>
                  Rs{price.toFixed(0)}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {selectedLabel === "Custom" && (
        <div className="flex items-center gap-2 mt-2">
          <input type="number" step="0.01" min="0.01" value={customValue}
            onChange={e => setCustomValue(e.target.value)}
            placeholder={unitType === "LITRE" ? "Litres" : "KG (e.g. 1.35)"}
            className="border rounded px-2 py-1 text-sm w-28 focus:outline-none focus:ring-1 focus:ring-blue-500" />
          {customValue && (
            <span className="text-xs text-gray-500">= {formatCurrency(priceBase * parseFloat(customValue || "0"))}</span>
          )}
          <button onClick={handleCustomAdd}
            className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700">
            Add
          </button>
        </div>
      )}
    </div>
  );
}
