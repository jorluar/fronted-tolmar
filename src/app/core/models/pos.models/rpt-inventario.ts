export interface RptInventario{
	ID: number;
    CODIGO: string;
	DESCRIPCION: string;
    CATEGORIA: string;
    DIVISION: string;
    STOCK_GENERAL: number;
    CANT_ALMACEN: number;
    ALMACEN: string;
    CANT_MINIMA: number;
    PRECIO_COSTO: number;
    PRECIO_VENTA: number;
    ULTIMA_COMPRA: string;
    ULTIMA_VENTA: string;
    ESTADO: string
}

// Search Data
export interface SearchResult {
    tables: RptInventario[];
    total: number;
}