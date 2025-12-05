import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class AddIngDedService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar ingreso/dedución para un empleado en una planilla de pago--//
	register(token, cat): Observable<any>{
		let json = JSON.stringify(cat);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'payr_reginded', json, {headers: headers});
	}

}