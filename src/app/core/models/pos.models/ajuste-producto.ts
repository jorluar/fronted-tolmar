export interface AjusteProducto{
	fcaj_id: Number;
	fcaj_fecha: string;
	fcaj_tipo: string;
	fcaj_justificacion: string;
	fcaj_cantidad: Number;
	codigo:string;
	producto: string;
	almacen: string
}

// Search Data 
export interface SearchResult {
	tables: AjusteProducto[];
	total: number;
}