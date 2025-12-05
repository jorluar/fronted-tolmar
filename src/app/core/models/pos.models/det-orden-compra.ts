export interface DetOrdenCompra{
	id: number;
	cantidad: number;
	precio: number;
	preciov: number;
	importe: any;
	fcoc_id: number;
	codigo: string;
	nombre: string;
	idalm: number;
	almacen: string;
	pisv: string;
	isv: string
}

// Search Data 
export interface SearchResult {
	tables: DetOrdenCompra[];
	total: number;
}