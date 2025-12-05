import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class RegaliaService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar Regalía--//
	register(token, reg): Observable<any>{
		let json = JSON.stringify(reg);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'regp_register', json, {headers: headers});
	}

	//--Registrar Regalía de Producto--//
	registerp(token, prorg): Observable<any>{
		let json = JSON.stringify(prorg);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'regp_registerp', json, {headers: headers});
	}

	//--Actualizar registro de Regalía--//
	update(token, reg): Observable<any>{
		let json = JSON.stringify(reg);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'regp_update', json, {headers: headers});
	}

	//--Actualizar puntos acumulados de cliente--//
	updatePuntos(reg): Observable<any>{
		let json = JSON.stringify(reg);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.put(this.url+'regp_updatecl', json, {headers: headers});
	}

	//--Actualizar registro de producto en Regalía--//
	updatep(token, prodrg): Observable<any>{
		let json = JSON.stringify(prodrg);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'regp_updatep', json, {headers: headers});
	}

    //--Consultar una Regalía específica
    getRegalia(idr): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'regp_show/'+idr, {headers: headers}); 
	}

	//--Consultar detalle de una Regalía específica
    getRegaliad(idr): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'regp_showd/'+idr, {headers: headers}); 
	}
	
	// Obtener todos los productos asignados a Regalías
	getProdRegalias(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'regp_showgp', {headers: headers});
	}
	
	// Obtener todas las Regalías
	getRegalias(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'regp_showg', {headers: headers});
	}

	// Obtener productos en regalía activos para select
	getProRegaliasl(ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'regp_showsl/'+ids, {headers: headers});
	} 
}