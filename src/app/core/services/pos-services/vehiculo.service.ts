import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class VehiculoService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar Vehiculo--//
	register(token, cli): Observable<any>{
		let json = JSON.stringify(cli);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'veh_register', json, {headers: headers});
	}

	//--Actualizar registro de Vehiculo--//
	update(token, cli): Observable<any>{
		let json = JSON.stringify(cli);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'veh_update', json, {headers: headers});
	}

    //--Consultar un Vehiculo específico
    getVehiculo(idv): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'veh_show/'+idv, {headers: headers}); 
	}
	
	// Obtener todos los Vehiculos
	getVehiculos(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'veh_showg', {headers: headers});
	}

	// Obtener todos los Vehiculos activos para select
	getVehiculosl(ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'veh_showsl/'+ids, {headers: headers});
	}
}