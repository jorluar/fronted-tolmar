export interface DeVentas{
	ID_DEV: number;
	ID_FACT: string;
	FECHA_DEV: string;
	FECHA_FACT: string;
	TOTAL_DEV: number;
	TOTAL_FACT: number;
	ESTADO: string;
	USUARIO: string;
	CLIENTE: string
}

// Search Data 
export interface SearchResult {
	tables: DeVentas[];
	total: number;
}