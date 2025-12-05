export interface DetPlanillap{
	idem: number;
	empleado: string;
	ingresos: number;
	deducciones: number;
    totalp: number
}

// Search Data 
export interface SearchResult {
	tables: DetPlanillap[];
	total: number;
  }