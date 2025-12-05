import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class ClienteService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar cliente--//
	register(token, cli): Observable<any>{
		let json = JSON.stringify(cli);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'cli_register', json, {headers: headers});
	}

	//--Registrar abono del cliente--//
	regAbono(cli): Observable<any>{
		let json = JSON.stringify(cli);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.post(this.url+'cli_regabono', json, {headers: headers});
	}

	//--Registrar abono a favor del cliente--//
	regSaldo(cli): Observable<any>{
		let json = JSON.stringify(cli);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.post(this.url+'cli_regsaldo', json, {headers: headers});
	}

	//--Actualizar registro de cliente--//
	update(token, cli): Observable<any>{
		let json = JSON.stringify(cli);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'cli_update', json, {headers: headers});
	}

	//--Actualizar registro de cliente--//
	updateId(cliente): Observable<any>{
		let json = JSON.stringify(cliente);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.put(this.url+'cli_updateid', json, {headers: headers});
	}

    //--Consultar un cliente específico
    getCliente(idc): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'cli_show/'+idc, {headers: headers}); 
	}

	//--Consultar pagos realizados por los clientes
    getPagosrpt(tp, idc): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'cli_show/'+tp+'/'+idc, {headers: headers}); 
	}

	// Obtener los clientes activos
	getClienteh(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'cli_showh', {headers: headers});
	} 
	
	// Obtener todos los clientes
	getClientes(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'cli_showg', {headers: headers});
	} 

	// Obtener total Clientes (habilitados/deshabilitados) para dashboard
	getClientestdh(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'cli_showthd', {headers: headers});
	} 

	// Obtener los clientes activos para select
	getClientesl(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'cli_showsl', {headers: headers});
	}

	// Obtener los clientes activos y que tengan credito para select
	getClienteslc(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'cli_showslc', {headers: headers});
	}

	// Obtener los clientes al credito con saldo para select
	getClienteCred(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'cli_showcre', {headers: headers});
	}

	// Obtener los clientes para select de reporte de clientes
	getClienteslr(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'cli_showslr', {headers: headers});
	} 

	// Obtener los clientes para select de modulo de regalías
	getClienteslrg(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'cli_showslrg', {headers: headers});
	} 

	// Obtener los clientes que han realizado pagos para select
	getClienteslpg(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'cli_showslpg', {headers: headers});
	} 

	//--Reporte de clientes con parámetros
	getRptCli(paramdt): Observable<any>{
		let json = JSON.stringify(paramdt);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.post(this.url+'cli_showrpc', json, {headers: headers});
	}

	//--Consultar abonos de un cliente específico
    getAbCliente(idc, tp): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'cli_showabc/'+idc+'/'+tp, {headers: headers}); 
	}

	//--Consultar abonos de un cliente específico
    getPagCliente(idc, tp): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'cli_showpagc/'+idc+'/'+tp, {headers: headers}); 
	}

	//--Consultar total en facturas al crédito pendientes de un cliente
    getDataCred(idc): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'cli_vtapend/'+idc, {headers: headers}); 
	}

	//--Consultar total en facturas al crédito pagadas de un cliente
    getCredPag(idc): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'cli_vtacrepag/'+idc, {headers: headers}); 
	}
}