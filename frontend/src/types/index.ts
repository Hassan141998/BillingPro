export interface CartItem {
  productId: string;
  productName: string;
  unitLabel: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
  unitType: string;
  basePrice: number;
  requiresPrescription?: boolean;
  controlledSubstance?: boolean;
}

export interface UnitOption {
  label: string;
  multiplier: number;
  description: string;
}

export const MEDICAL_UNITS: UnitOption[] = [
  { label: "Tablet", multiplier: 1, description: "1 tablet" },
  { label: "Strip", multiplier: 10, description: "1 strip = 10 tablets" },
  { label: "Box", multiplier: 100, description: "1 box = 100 tablets" },
  { label: "Piece", multiplier: 1, description: "1 piece" },
];

export const WEIGHT_UNITS: UnitOption[] = [
  { label: "100g", multiplier: 0.1, description: "100 grams" },
  { label: "250g", multiplier: 0.25, description: "250 grams" },
  { label: "500g", multiplier: 0.5, description: "500 grams" },
  { label: "1 kg", multiplier: 1, description: "1 kilogram" },
  { label: "5 kg", multiplier: 5, description: "5 kilograms" },
  { label: "Custom", multiplier: 0, description: "Enter custom weight" },
];

export const LIQUID_UNITS: UnitOption[] = [
  { label: "250ml", multiplier: 0.25, description: "250 millilitres" },
  { label: "500ml", multiplier: 0.5, description: "500 millilitres" },
  { label: "1 L", multiplier: 1, description: "1 litre" },
  { label: "Custom", multiplier: 0, description: "Enter custom volume" },
];

export const RESTAURANT_UNITS: UnitOption[] = [
  { label: "Half", multiplier: 0.6, description: "Half portion" },
  { label: "Full", multiplier: 1, description: "Full portion" },
  { label: "Family", multiplier: 3, description: "Family portion (×3)" },
];

export const PIECE_UNITS: UnitOption[] = [
  { label: "Piece", multiplier: 1, description: "Per piece" },
];
