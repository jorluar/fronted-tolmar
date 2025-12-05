import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class CotizaCompraService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar cotización de Compra--//
	register(token, ccpra): Observable<any>{
		let json = JSON.stringify(ccpra);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'czcp_register', json, {headers: headers});
	}

	//--Actualizar registro de cotización de compra--//
	update(token, ccpra): Observable<any>{
		let json = JSON.stringify(ccpra);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'czcp_update', json, {headers: headers});
	}

    //--Consultar una cotización de compra específica
    getCotizaCompra(idc): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'czcp_show/'+idc, {headers: headers}); 
	}

	//--Consultar detalle de una cotización de compra específica 
    getCotizaComprad(idc, mod, ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'czcp_showd/'+idc+'/'+mod+'/'+ids, {headers: headers}); 
	}

	//--Consultar cotización de compras para select
    getCotizaComprasl(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'czcp_showsl', {headers: headers}); 
	}

	// Obtener cotización de compras por rango de fechas
	getCotizaComprafh(fi, ff): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'czcp_showfh/'+fi+'/'+ff, {headers: headers});
	} 
	
	// Obtener todas las cotizaciones de Compras
	getCotizaCompras(ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'czcp_showg/'+ids, {headers: headers}); 
	}
}