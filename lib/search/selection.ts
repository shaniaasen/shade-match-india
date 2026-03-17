export interface SearchSelectionState {
  category: string;
  brandId: string;
  productId: string;
  shadeId: string;
}

export function applyCategorySelection(
  state: SearchSelectionState,
  category: string
): SearchSelectionState {
  return {
    ...state,
    category,
    brandId: "",
    productId: "",
    shadeId: ""
  };
}

export function applyBrandSelection(
  state: SearchSelectionState,
  brandId: string
): SearchSelectionState {
  return {
    ...state,
    brandId,
    productId: "",
    shadeId: ""
  };
}

export function applyProductSelection(
  state: SearchSelectionState,
  productId: string
): SearchSelectionState {
  return {
    ...state,
    productId,
    shadeId: ""
  };
}
