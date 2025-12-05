export interface Comision{
	fcec_id: number;
	porcentaje: number;
	estado: string
	empleado: string,
	fcem_id: number
}

// Search Data 
export interface SearchResult {
	tables: Comision[];
	total: number;
  }