export interface Categoria{
	fcca_id: Number;
	fcca_codigo: string;
	fcca_nombre: string;
	fcca_estado: string;
	division: string
}

// Search Data 
export interface SearchResult {
	tables: Categoria[];
	total: number;
}