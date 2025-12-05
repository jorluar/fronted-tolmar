export interface ProductMin{
	Codigo: string;
	Nombre: string;
	Cantidad_Minima: number;
	Stock: number;
	Categoria: string
}

// Search Data 
export interface SearchResult {
	tables: ProductMin[];
	total: number;
}