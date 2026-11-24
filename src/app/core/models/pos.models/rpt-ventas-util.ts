export interface rptVentasUtil{
	NO: number;
	FECHA: string;
	CLIENTE: string;
	CODIGO: string;
	DESCRIPCION: string;
	CANT: number;
	COSTO_NETO: number;
	PRECIO: number;
	IMPORTE: number;
	UTILIDAD: number
}

// Search Data 
export interface SearchResult {
	tables: rptVentasUtil[];
	total: number;
}