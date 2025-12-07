import { z } from 'zod';
import { SymbolSchema, LeverageSchema } from './base.schema.js';

export const SetLeverageSchema = z.object({
  symbol: SymbolSchema,
  leverage: LeverageSchema
});

export const GetLeverageSchema = z.object({
  symbol: SymbolSchema
});

export const GetFundingRateSchema = z.object({
  symbol: SymbolSchema
});
