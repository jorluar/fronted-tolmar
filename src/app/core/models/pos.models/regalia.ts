export interface Regalia{
	ID: number;
	FECHA: string;
	CLIENTE: string;
	USUARIO: string;
	PUNTOS_CANJEADOS: number;
	TOTAL_REGALIA: string
}

// Search Data 
export interface SearchResult {
	tables: Regalia[];
	total: number;
}