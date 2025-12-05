export interface Empleado{
	fcem_id: number;
	fcem_nombre_completo: string;
    fcem_identidad: string;
    fcem_telefono: string;
	fcem_correo: string;
    fcem_fecha_nacimiento: string
}

// Search Data
export interface SearchResult {
    tables: Empleado[];
    total: number;
}