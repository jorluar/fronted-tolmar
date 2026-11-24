export interface Ventas{
	codigo: string;
	producto: string;
	total: number
}

// Search Data 
export interface SearchResult {
	tables: Ventas[];
	total: number;
}