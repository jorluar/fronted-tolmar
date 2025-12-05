import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class CotizaVentaService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar cotización de Venta--//
	register(token, ccpra): Observable<any>{
		let json = JSON.stringify(ccpra);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'czcv_register', json, {headers: headers});
	}

	//--Actualizar registro de cotización de Venta--//
	update(token, ccvta): Observable<any>{
		let json = JSON.stringify(ccvta);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'czcv_update', json, {headers: headers});
	}

    //--Consultar una cotización de Venta específica
    getCotizaVenta(idv): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'czcv_show/'+idv, {headers: headers}); 
	}

	//--Consultar una cotización de Venta específica
    getCotizaVentaUsr(idu, md): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'czcv_showus/'+idu+'/'+md, {headers: headers}); 
	}

	//--Consultar detalle de una cotización de Venta específica
    getCotizaVentad(idv): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'czcv_showd/'+idv, {headers: headers}); 
	}

	//--Cancelar cotización de venta
	cancelCtv(idv, usr): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'czcv_cancel/'+idv+'/'+usr, {headers: headers});
	}

	//--Registrar cotización de venta
	registrarCtv(idv, usr): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'czcv_registrar/'+idv+'/'+usr, {headers: headers});
	}

	//--Consultar cotización de Ventas para select
    getCotizaVentasl(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'czcv_showsl', {headers: headers}); 
	}

	// Obtener cotización de Ventas por rango de fechas
	getCotizaVentafh(fi, ff): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'czcv_showfh/'+fi+'/'+ff, {headers: headers});
	} 
	
	// Obtener todas las cotizaciones de Ventas
	getCotizaVentas(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'czcv_showg', {headers: headers});
	} 

	//--Obtener stock real de un producto por almacen
	getStockReal(idp, idam): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_stockReal/'+idp+'/'+idam, {headers: headers});
	}
}