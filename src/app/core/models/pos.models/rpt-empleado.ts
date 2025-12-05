export interface RptEmpleado{
	ID: number;
	NOMBRE: string;
    IDENTIDAD: string;
    CORREO: string;
	FECHA_NAC: string;
    SALARIO: number,
    USUARIO: string,
    PERFIL: string,
    PLANILLA: string,
    ESTADO: string,
    TELEFONO: string
}

// Search Data
export interface SearchResult {
    tables: RptEmpleado[];
    total: number;
}