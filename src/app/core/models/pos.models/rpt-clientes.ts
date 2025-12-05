export interface RptCliente{
	ID: number;
	NOMBRE: string;
    IDENTIDAD: string;
    RTN: string;
    DOMICILIO: string;
    DIREC_ENVIO: string;
    CORREO: string;
    TELEFONO: string;
    ESTADO: string;
    CREDITO: string;
    LIMITE_CREDITO: string;
    CREDITO_ACTUAL: string
}

// Search Data
export interface SearchResult {
    tables: RptCliente[];
    total: number;
}