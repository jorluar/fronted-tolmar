export interface ProductoRegalia{
	CODIGO: string;
	NOMBRE: string;
	NUM_PUNTOS: string;
	ESTADO_REGALIA: string
}

// Search Data 
export interface SearchResult {
	tables: ProductoRegalia[];
	total: number;
}