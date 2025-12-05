export interface Kardex{
	Transaccion: string;
	Tipo: string;
	Fecha: string;
	Cantidad: Number;
	Precio_costo: Number;
	Precio_venta: Number;
	Codigo: string,
	Producto: string,
	Almacen: string
}

// Search Data 
export interface SearchResult {
	tables: Kardex[];
	total: number;
  }