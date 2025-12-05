export interface DetRegCompra{
	id: number;
	cantidad: number;
	precio: number;
	preciov: number;
	importe: number;
	fccp_id: number;
	codigo: string;
	nombre: string;
	idalm: number;
	almacen: string
}

// Search Data 
export interface SearchResult {
	tables: DetRegCompra[];
	total: number;
}