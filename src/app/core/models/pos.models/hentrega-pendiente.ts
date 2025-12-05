export interface HentregaProducto{
	ID:number;
	NO_FACTURA: string;
	FECHA: string;
	CLIENTE: string
	TIPO_VENTA: string;
	MOTORISTA: string;
	VEHICULO: string
}

// Search Data 
export interface SearchResult {
	tables: HentregaProducto[];
	total: number;
  }