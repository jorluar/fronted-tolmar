import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class ProveedorService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar Proveedor--//
	register(token, cli): Observable<any>{
		let json = JSON.stringify(cli);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'prv_register', json, {headers: headers});
	}

	//--Actualizar registro de Proveedor--//
	update(token, cli): Observable<any>{
		let json = JSON.stringify(cli);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'prv_update', json, {headers: headers});
	}

    //--Consultar un Proveedor específico
    getProveedor(idp): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'prv_show/'+idp, {headers: headers}); 
	}

	// Obtener los Proveedors activos
	getProveedorh(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'prv_showh', {headers: headers});
	} 

	// Obtener los Proveedors activos para select
	getProveedorsl(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'prv_showsl', {headers: headers});
	} 

	// Obtener los Proveedors para select
	getProveedorslp(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'prv_showslp', {headers: headers});
	} 

	// Obtener los Proveedors0 para select de reportes
	getProveedorslr(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'prv_showslr', {headers: headers});
	} 
	
	// Obtener todos los Proveedores
	getProveedores(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'prv_showg', {headers: headers});
	}

	// Obtener lista de Proveedores para reporte
	getProveedoresrpt(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'prv_showprovr', {headers: headers});
	}
}