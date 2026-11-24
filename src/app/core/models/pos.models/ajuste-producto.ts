export interface AjusteProducto{
	NO: Number;
	FECHA: string;
	TIPO: string;
	JUSTIFICACION: string;
	CANTIDAD: Number;
	CODIGO:string;
	DESCRIPCION: string;
	ALMACEN: string;
	USUARIO: string
}

// Search Data 
export interface SearchResult {
	tables: AjusteProducto[];
	total: number;
}