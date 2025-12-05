export interface Producto{
	fcpr_id: number;
	fcpr_codigo: string;
	fcpr_nombre: string;
	fcpr_precio_costo: number;
	fcpr_precio_venta: number;
	unidad: string;
	categoria: string;
	fcpr_stock: number;
	fcpr_estado: string;
	fcpr_cod_barra: string
}

// Search Data 
export interface SearchResult {
	tables: Producto[];
	total: number;
  }