export interface Rptpagoscli{
	FECHA: string;
	CLIENTE:string;
	MONTO: string;
	OBSERVACION: string;
	TIPO_PAGO: string,
	COBRADO_POR: string
}

// Search Data 
export interface SearchResult {
	tables: Rptpagoscli[];
	total: number;
}