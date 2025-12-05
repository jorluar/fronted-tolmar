export interface Venta{
	fcvta_id: number;
	fcvta_fecha: string;
	fcvta_subtotal: number;
	fcvta_isv: number;
	fcvta_total: number;
	fcvta_efectivo: number;
	fcvta_tar_debito: number;
	fcvta_tar_credito: number;
	fcvta_transferencia: number;
	fcvta_cheque: number;
    fcvta_estado: string;
	fcvta_tipo: string;
	fctp_id: number;
	cliente: string
}

// Search Data 
export interface SearchResult {
	tables: Venta[];
	total: number;
}