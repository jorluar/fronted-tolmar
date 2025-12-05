export interface Cliente{
	fccl_id: number;
	fccl_nombre_completo: string;
	fccl_identidad: string;
	fccl_telefono: string;
	fccl_correo: string;
	fccl_limite_credito: number;
	fccl_credito_actual: number;
	fccl_credito_disponible: number;
}

// Search Data 
export interface SearchResult {
	tables: Cliente[];
	total: number;
  }

  