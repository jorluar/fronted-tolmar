import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class VentaService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar Venta--//
	register(token, vta): Observable<any>{
		let json = JSON.stringify(vta);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'vta_register', json, {headers: headers});
	}

	//--Actualizar registro de Venta--//
	update(token, vta): Observable<any>{
		let json = JSON.stringify(vta);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'vta_update', json, {headers: headers});
	}

    //--Consultar una Venta específica
    getVenta(idv): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_show/'+idv, {headers: headers}); 
	}

	//--Consultar Ventas por tipo
    getVentatp(tp): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_showtp/'+tp, {headers: headers}); 
	}

	// Obtener Ventas por rango de fechas
	getVentafh(fi, ff): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'vta_showfh/'+fi+'/'+ff, {headers: headers});
	} 
	
	// Obtener todas los Ventas
	getVentas(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'vta_showg', {headers: headers});
	} 

	// Obtener total Ventas invertido por rango de fecha
	getVentastcp(fi,ff): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'vta_showtfh/'+fi+'/'+ff, {headers: headers});
	} 
}