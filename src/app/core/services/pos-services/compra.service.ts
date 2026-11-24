import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class CompraService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar Compra--//
	register(token, cpra): Observable<any>{
		let json = JSON.stringify(cpra);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'cpr_register', json, {headers: headers});
	}

	//--Actualizar registro de compra--//
	update(token, cpra): Observable<any>{
		let json = JSON.stringify(cpra);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'cpr_update', json, {headers: headers});
	}

    //--Consultar una compra específica
    getCompra(idc): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'cpr_show/'+idc, {headers: headers}); 
	}

	//--Consultar compras por tipo
    getCompratp(tp): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'cpr_showtp/'+tp, {headers: headers}); 
	}

	// Obtener compras por rango de fechas
	getComprafh(fi, ff): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'cpr_showfh/'+fi+'/'+ff, {headers: headers});
	} 
	
	// Obtener todas los Compras
	getCompras(ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'cpr_showg/'+ids, {headers: headers});
	} 

	// Obtener total Compras invertido por rango de fecha
	getComprastcp(fi,ff): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'cpr_showtfh/'+fi+'/'+ff, {headers: headers});
	} 

	//--Consultar detalle de una compra específica
    getComprad(idc): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'cpr_showd/'+idc, {headers: headers}); 
	}

	//--Consultar detalle de una compra específica
    getCompradt(idc): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'cpr_showdt/'+idc, {headers: headers}); 
	}

	//--Consultar detalle de una compra específica para excel
    getCompradcp(idc): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'cpr_showdcp/'+idc, {headers: headers}); 
	}

	//--Reporte de cotizaciones--// 
	getRptCotiza(paramct): Observable<any>{
		let json = JSON.stringify(paramct);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.post(this.url+'cpr_showrpct', json, {headers: headers});
	}

	//--Reporte de ordenes-- //
	getRptOrden(paramoc): Observable<any>{
		let json = JSON.stringify(paramoc);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.post(this.url+'cpr_showrpoc', json, {headers: headers});
	}

	//--Reporte de compras--//
	getRptCompra(paramcp): Observable<any>{
		let json = JSON.stringify(paramcp);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.post(this.url+'cpr_showrpcp', json, {headers: headers});
	}

	//--Obtener el detalle de una compra específica
    getCompraId(idc): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'cpr_showdc/'+idc, {headers: headers}); 
	}

	//--Liquidar una factura de compra específica
    liqCpracred(idc): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'cpr_updcpracr/'+idc, {headers: headers}); 
	}

	/** Consultar facturas de compra al crédito */
	getFcpracred(fact): Observable<any>{
		let json = JSON.stringify(fact);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.post(this.url+'cpr_showrpfcc', json, {headers: headers});
	}
} 