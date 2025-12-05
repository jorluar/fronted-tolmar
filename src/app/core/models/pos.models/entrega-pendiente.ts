export interface EntregaProducto{
	NO_FACTURA: string;
	FECHA: string;
	CLIENTE: string
	TIPO_VENTA: string;
	VENDEDOR: string;
	FLETE: string
}

// Search Data 
export interface SearchResult {
	tables: EntregaProducto[];
	total: number;
  }