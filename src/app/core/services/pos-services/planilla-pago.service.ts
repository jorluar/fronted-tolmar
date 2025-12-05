import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global } from './api.global';

@Injectable()

export class PlanillaPagoService{
	public url: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
	}

	//--Registrar planilla de pago--//
	register(token, plani): Observable<any>{
		let json = JSON.stringify(plani);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'payr_register', json, {headers: headers});
	}

	//--Actualizar registro de planilla de pago--//
	update(token, plani): Observable<any>{
		let json = JSON.stringify(plani);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'payr_update', json, {headers: headers});
	}

	//--Actualizar detalle de registro de planilla de pago--//
	updatedt(token, plani): Observable<any>{
		let json = JSON.stringify(plani);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'payr_updateDet', json, {headers: headers});
	}

    //--Consultar un planilla de pago específico
    getPlanillaPago(idpla): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'payr_show/'+idpla, {headers: headers}); 
	}
	
	// Obtener todas las planilla de pago
	getPlanillaPagos(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'payr_showg', {headers: headers});
	}

	// Obtener los tipos de planilla de pago habilitados
	getTiposPlanilla(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'payr_showtp', {headers: headers});
	}

	// Obtener las planilla de pago con estado generada
	getPlanillasGn(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'payr_showph', {headers: headers});
	}

	//--Consultar los ingresos de un empleados en una planilla de pago específico
	getEmpIngresos(idp, ide): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'payr_showinem/'+idp+'/'+ide, {headers: headers}); 
	}

	//--Consultar las deducciones de un empleado en una planilla de pago específico
	getEmpDeduc(idp, ide): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'payr_showdem/'+idp+'/'+ide, {headers: headers}); 
	}

	//--Cerrar una planilla de pago específico
	closePayroll(idp): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'payr_closep/'+idp, {headers: headers}); 
	}

	//--Eliminar detalle de una planilla de pago específico
	delDetallePlan(idt): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'payr_delDet/'+idt, {headers: headers}); 
	}

	//--Consultar detalle de una planilla de pago específico
	detallePlan(idt): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'payr_detPlani/'+idt, {headers: headers}); 
	}

	//--Consultar detalle de voucher de planilla de pago específico
	getDetVoucher(idp, ide): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'payr_detVoucher/'+idp+'/'+ide, {headers: headers}); 
	}
}