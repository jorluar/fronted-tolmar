export interface RptInventario{
	ID: number;
    CODIGO: string;
	PRODUCTO: string;
    CATEGORIA: string;
    DIVISION: string;
    CANTIDAD: number;
    ALMACEN: string;
    STOCK_GENERAL: number;
    CANT_MINIMA: number;
    PRECIO_COSTO: number;
    PRECIO_VENTA: number;
    MONTO_DESC: number;
    PORC_DESC: string;
    ESTADO: string
}

// Search Data
export interface SearchResult {
    tables: RptInventario[];
    total: number;
}