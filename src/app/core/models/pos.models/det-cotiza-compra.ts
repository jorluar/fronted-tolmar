export interface DetCotizaCompra{
	id: number;
	codigo: string;
	nombre: string;
	precio: number;
	cantidad: number;
	importe: any;
	preciov: number;
	idalm: number;
	almacen: string;
	isv: string;
	fccc_id: number;
	pisv: string;
	rebaja: number
}

// Search Data  
export interface SearchResult {
	tables: DetCotizaCompra[];
	total: number;
}