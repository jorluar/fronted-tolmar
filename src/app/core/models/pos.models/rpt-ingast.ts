export interface ReportES{
	fecha: string;
	tipo: string;
	descrip: string
	prov: string;
	nfact: string;
	monto: number;
	usuario: string;
	empleado: string
}

// Search Data 
export interface SearchResult {
	tables: ReportES[];
	total: number;
  }