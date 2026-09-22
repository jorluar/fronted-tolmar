export interface rptCaja{
	fecha: string;
	cajai: number;
	total: number;
	contado: number;
	credito: number;
	tdebito: number;
	tcredito: number;
	transf: number;
	cheque: number;
	usuario: string
}

// Search Data 
export interface SearchResult {
	tables: rptCaja[];
	total: number;
}