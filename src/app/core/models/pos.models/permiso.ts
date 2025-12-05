export interface Permiso{
  usuario: string;
  permiso: string;
  estado: string;
  idprm: number
} 

// Search Data
export interface SearchResult {
  tables: Permiso[];
  total: number;
}

export interface DetPermisos {
	id: number;
	nombre: string;
  estado: string;
  iduser: number;
  usuario: number
}