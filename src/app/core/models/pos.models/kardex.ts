export interface Kardex{
	NO: number;
	N_FACTURA: string;
	CLIENTE_PROVEEDOR: string;
	FECHA_MOV: string;
	TIPO: string;
	CODIGO: string;
	DESCRIPCION: string,
	CANT: number,
	PRECIO_COSTO: number;
	PRECIO_VENTA: number;
	USUARIO: string
}

// Search Data 
export interface SearchResult {
	tables: Kardex[];
	total: number;
  }