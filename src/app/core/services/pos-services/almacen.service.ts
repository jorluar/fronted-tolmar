import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class AlmacenService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar Almacen--//
	register(token, cli): Observable<any>{
		let json = JSON.stringify(cli);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'alm_register', json, {headers: headers});
	}

	//--Actualizar registro de Almacen--//
	update(token, cli): Observable<any>{
		let json = JSON.stringify(cli);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'alm_update', json, {headers: headers});
	}

    //--Consultar un Almacen específico
    getAlmacen(idp): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'alm_show/'+idp, {headers: headers}); 
	}

	// Obtener los Almacenes activos
	getAlmacenh(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'alm_showh', {headers: headers});
	} 
	
	// Obtener todos los Almacenes
	getAlmacenes(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'alm_showg', {headers: headers});
	}

	// Obtener todos los Almacenes activos para select
	getAlmacenesl(ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'alm_showsl/'+ids, {headers: headers});
	}

	//--Consultar almacenes asignados a un Producto específico con stock mayor a cero
    getAlmacenProd(idpro, ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'alm_showpr/'+idpro+'/'+ids, {headers: headers}); 
	}

	//--Consultar almacenes asignados a un Producto específico con stock mayor o igual a cero
    getAlmacenProdu(idpro): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'alm_showprt/'+idpro, {headers: headers}); 
	}

	//--Consultar almacenes asignados a un Producto específico 
    getAlmacenProdcp(idpro, ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'alm_showprcp/'+idpro+'/'+ids, {headers: headers}); 
	}

	//--Consultar almacenes asignados a un Producto específico
    getAlmacenProdt(idpro, ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'alm_showpro/'+idpro+'/'+ids, {headers: headers}); 
	}

	// Obtener todas las tiendas/sucursales
	getTiendas(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'alm_showtd', {headers: headers});
	}
}