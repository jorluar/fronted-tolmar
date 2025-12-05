import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class OrdenCompraService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar orden de Compra--//
	register(token, ccpra): Observable<any>{
		let json = JSON.stringify(ccpra);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'orcp_register', json, {headers: headers});
	}

	//--Actualizar registro de orden de compra--//
	update(token, ccpra): Observable<any>{
		let json = JSON.stringify(ccpra);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'orcp_update', json, {headers: headers});
	}

    //--Consultar una orden de compra específica
    getOrdenCompra(ido): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'orcp_show/'+ido, {headers: headers}); 
	}

	//--Consultar detalle de una orden de compra específica
    getOrdenComprad(ido): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'orcp_showd/'+ido, {headers: headers}); 
	}

	//--Cerrar una orden específica
    closeOrden(ido): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'orcp_closeoc/'+ido, {headers: headers}); 
	}

	//--Consultar orden de compras para select
    getOrdenComprasl(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'orcp_showsl', {headers: headers}); 
	}

	// Obtener orden de compras por rango de fechas
	getOrdenComprafh(fi, ff): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'orcp_showfh/'+fi+'/'+ff, {headers: headers});
	} 
	
	// Obtener todas las cotizaciones de Compras
	getOrdenCompras(ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'orcp_showg/'+ids, {headers: headers});
	} 

	//--Obtener el detalle de una orden específica
    getOrdenId(ido): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'orcp_showdo/'+ido, {headers: headers}); 
	}
}