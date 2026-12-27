import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global, globalES } from './api.global';

@Injectable()

export class InGaService{
	public url: string;
	public urles: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
		this.urles = globalES.url;
	}

	//--Registrar Ingreso/gasto--//
	register(token, inga): Observable<any>{
		let json = JSON.stringify(inga);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'inga_register', json, {headers: headers});
	}

	//--Actualizar registro de Ingreso/gasto--//
	update(token, inga): Observable<any>{
		let json = JSON.stringify(inga);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'inga_update', json, {headers: headers});
	}

    //--Consultar un Ingreso/gasto específica
    getInGa(ides): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'inga_show/'+ides, {headers: headers}); 
	}
	
	// Obtener todos los ingresos/gastos
	getInGas(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'inga_showg', {headers: headers});
	}

	// Obtener todos las salidas tipo inversión
	getInvr(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'inga_showi', {headers: headers});
	}
	
	//--Imprimir ticket comprobante de ingresos y gastos //   
	ticket(dataVta: FormData): Observable<any>{
		return this._http.post<any>(`${this.urles}ticket.php`,dataVta);
	}
	
	//--Generar reporte de ingresos y gastos
	rptES(token, parm): Observable<any>{
		let json = JSON.stringify(parm);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'inga_rpt', json, {headers: headers});
	}
}