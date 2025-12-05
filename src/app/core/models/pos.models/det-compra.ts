export interface DetCompra{
	Codigo: string;
	Producto: string;
	Cantidad: string;
	Precio_Costo: string;
	Precio_Venta: string;
    Importe: string;
	Almacen: string;
	ISV: string
}

// Search Data 
export interface SearchResult {
	tables: DetCompra[];
	total: number;
}