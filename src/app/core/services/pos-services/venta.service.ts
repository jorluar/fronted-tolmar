import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { global, globaltk, globaltkp } from './api.global';

@Injectable({
	providedIn: 'root'
})

export class VentaService{
	public url: string;
	public urltk: string;
	public urltkp: string;

	constructor(public _http: HttpClient){
		this.url = global.url;
		this.urltk = globaltk.url;
		this.urltkp = globaltkp.url;
	}

	//--Imprimir ticket de factura de Venta--//   
	ticket(dataVta: FormData): Observable<any>{
		console.log('imprime ticket: ' + this.urltkp+'ticket.php')
		return this._http.post<any>(`${this.urltkp}ticket.php`,dataVta);
	}

	//--Imprimir ticket de devolución de Venta--// 
	ticketd(dataVta: FormData): Observable<any>{
		return this._http.post<any>(`${this.urltkp}ticketdv.php`,dataVta);
	}

	//--Registrar factura para ticket--//   
	regTicket(venta): Observable<any>{
		let json = JSON.stringify(venta);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.post(this.urltk+'vta_registertk', json, {headers: headers});
	} 

	//--Actualizar conteo de copias--//  
	upCopy(idvta): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.urltk+'vta_updatecp/'+idvta, {headers: headers});
	} 

	//--Registrar Venta--//
	register(token, venta): Observable<any>{
		let json = JSON.stringify(venta);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'vta_register', json, {headers: headers});
	}

	//--Registrar devolución de Venta--//
	registerdv(token, venta): Observable<any>{
		let json = JSON.stringify(venta);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'vta_registerdv', json, {headers: headers});
	}

	//--Registrar monto inicial de caja--//
	regcja(venta): Observable<any>{
		let json = JSON.stringify(venta);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.post(this.url+'vta_registercj', json, {headers: headers});
	}
	
	//--Actualizar registro de Venta--//
	update(token, venta): Observable<any>{
		let json = JSON.stringify(venta);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'vta_update', json, {headers: headers});
	}

	//--Actualizar registro de Venta--//
	liqFactura(venta): Observable<any>{
		let json = JSON.stringify(venta);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.put(this.url+'vta_liquidarf', json, {headers: headers});
	}

	//--Registrar Venta--//
	cierre(token, venta): Observable<any>{
		let json = JSON.stringify(venta);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.post(this.url+'vta_cierre', json, {headers: headers});
	}

	//--Actualizar registro de Venta al momento del cobro--// 
	updateCb(token, venta): Observable<any>{
		let json = JSON.stringify(venta);
		let headers = new HttpHeaders().set('Content-Type','application/json')
										.set('Authorization', token);

		return this._http.put(this.url+'vta_upCobro', json, {headers: headers});
	}

	//--Devolución de pago de factura de venta-- 
    devtaPago(pagodev): Observable<any>{
		let json = JSON.stringify(pagodev);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.put(this.url+'vta_updatedev', json, {headers: headers}); 
	}

    //--Consultar una Venta específica
    getVenta(idv): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_show/'+idv, {headers: headers}); 
	}

	//--Consultar una Venta específica
    liquidaFaturav(idv): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_liquidav/'+idv, {headers: headers}); 
	}

	//--Consultar ventas por usuario
    getVentaUsr(idu): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_showus/'+idu, {headers: headers}); 
	}

	//--Consultar detalle de una de venta específica
    getVentad(idv): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_showd/'+idv, {headers: headers}); 
	}

	//--Consultar detalle de una de venta específica pendiente de entrega
    getVentade(idv): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_showde/'+idv, {headers: headers}); 
	}

	//--Consultar detalle de una de venta específica
    getVentadpdf(idv): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_showdpdf/'+idv, {headers: headers}); 
	}

	//--Consultar detalle de una de venta específica para devolucion
    getVentadv(idv): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_showdv/'+idv, {headers: headers}); 
	}

	//--Consultar ventas registradas para cobro
    getVentaReg(ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_showvr/'+ids, {headers: headers}); 
	}

	//--Consultar ventas al credito pendientes de pago
    getVentaCred(ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_showvcr/'+ids, {headers: headers}); 
	}

	//--Consultar datos de facturación
    getDatosFc(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_showsar', {headers: headers}); 
	}

	//--Consultar caja
    getCaja(ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_showcj/'+ids, {headers: headers}); 
	}

	//--Consultar de Ventas para select
    getVentasl(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_showsl', {headers: headers}); 
	}

	// Obtener cotización de Ventas por rango de fechas
	getVentafh(fi, ff): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'vta_showfh/'+fi+'/'+ff, {headers: headers});
	} 
	
	// Obtener todas las cotizaciones de Ventas
	getVentas(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'vta_showg', {headers: headers});
	} 

	// Obtener todas las devoluciones de venta no pagadas al cliente
	getDeventas(ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'vta_showdvta/'+ids, {headers: headers});
	} 

	// Obtener todas las devoluciones de venta pagadas al cliente
	getDeventasp(ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'vta_showdvtap/'+ids, {headers: headers});
	} 
 
	// Obtener tipos o clasificaciones
	getTipos(md): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'vta_showtp/'+md, {headers: headers});
	} 

	// Validar si ya se hizo cierre de ventas diario
	getCierre(ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'vta_showcr/'+ids, {headers: headers});
	}
	
	// Listar ventas realizadas en el dia para comprobar antes de cierre
	getVentasCb(ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type', 'application/json');

		return this._http.get(this.url+'vta_showcb/'+ids, {headers: headers});
	}

	//--Consultar total de ventas diario para dashboard--//
	getTotVtas(ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_showtvdh/'+ids, {headers: headers});
	}

	//--Total ventas en la presente semana 
	getWeekVtas(tmn, ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_showtweek/'+tmn+'/'+ids, {headers: headers});
	}
	

	//--Consultar totales para paneles superiores del dashboard--// 
	getPaneles(ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_showtpndh/'+ids, {headers: headers});
	}

	//--Consultar ventas con flete--//
	getFletes(venta): Observable<any>{
		let json = JSON.stringify(venta);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.post(this.url+'vta_showflete', json, {headers: headers});
	}

	//--Cerrar flete pendiente
	closeFlete(idvta, tp): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_editflete/'+idvta+'/'+tp, {headers: headers});
	}
	//--Obtener stock real de un producto por almacen 
	getStockReal(idp, idam): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_stockReal/'+idp+'/'+idam, {headers: headers});
	}

	//--Obtener Total ventas por cajero--
	getVtaCajero(fecha, ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_showtvcj/'+fecha+'/'+ids, {headers: headers});
	}

	//--Obtener ventas al crédito pendientes por cliente-- 
	getVtasCreCli(idcl): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_showvtcredp/'+idcl, {headers: headers});
	}

	//--Obtener detalle de una factura de venta ya cobrada--
	getVtaCob(idv): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_showvtac/'+idv, {headers: headers});
	}

	// Generar reporte de ventas 
	getRptVentas(venta): Observable<any>{
		let json = JSON.stringify(venta);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.post(this.url+'vta_rptvta', json, {headers: headers});
	}

	//--Obtener lista de devoluciones de venta
	getDevVtas(devta): Observable<any>{
		let json = JSON.stringify(devta);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.post(this.url+'vta_showrptdv', json, {headers: headers});
	}

	//--Revisar ventas al crédito sin cobrar
    cierreCred(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_cierrecred', {headers: headers}); 
	}

	//--Listar ventas al crédito sin cobrar
    getFactCredp(paramrpt): Observable<any>{
		let json = JSON.stringify(paramrpt);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.post(this.url+'vta_showfcpend', json, {headers: headers}); 
	}

	//--Obtener detalle de factura de venta--
	getDetVta(idv): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_showvta/'+idv, {headers: headers});
	}

	//--Obtener detalle de factura de venta--
	setEntregaPro(parament): Observable<any>{
		let json = JSON.stringify(parament);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.post(this.url+'vta_saventp', json, {headers: headers});
	}

	//--Obtener producto pendiente de entrega--/ 
	getEntregap(ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_showproent/'+ids, {headers: headers});
	}

	/**Acumular puntos a cliente */
	savePuntos(idcli, totalp): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_savepto/'+idcli+'/'+totalp, {headers: headers}); 
	}
	/**Acumulado de abonos por cajero */	
	abonosCajero(ids): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_showabn/'+ids, {headers: headers}); 
	}	
	//--Generar reporte de historico de entregas
	rptentrega(parament): Observable<any>{
		let json = JSON.stringify(parament);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.post(this.url+'vta_histent', json, {headers: headers}); 
	}

	//--Consultar vehiculos habilitados para select--//
	getVehiculos(): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_showveh', {headers: headers});
	}

	//--Reporte de cierre de caja--//   
	rptCierreCaja(cierre): Observable<any>{
		let json = JSON.stringify(cierre);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.post(this.url+'vta_rptcaja', json, {headers: headers});
	}

	//--Consultar detalle de entrega de productos por numero de factura de venta	
	detEntregPro(iden:number, idv:number): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_detEntp/'+iden+'/'+idv, {headers: headers}); 
	} 
	setDetVta(fentreg): Observable<any>{
		let json = JSON.stringify(fentreg);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.post(this.url+'vta_setentrega', json, {headers: headers});
	}

	//--Actualizar detalle de venta para entrega
	upDetVta(idvt:number): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_updentp/'+idvt, {headers: headers}); 
	} 
	/** Consultar top 100 de venta de productos */
	gettopvprods(fhi:string, fhf:string): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_topvprod/'+fhi+'/'+fhf, {headers: headers});
	}
	//--Reporte de Venta por fecha 
	getDetVtaDet(fhi:string, fhf:string): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_vtadet/'+fhi+'/'+fhf, {headers: headers}); 
	} 
	//--Reporte acumulado de ventas por producto durante la semana 
	getAcumVtap(fhi:string, fhf:string): Observable<any>{
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.get(this.url+'vta_acumvprod/'+fhi+'/'+fhf, {headers: headers}); 
	} 
	//--Reporte acumulado de ventas por producto durante la semana 
	getVtaUtilidad(vtaUtil): Observable<any>{
		let json = JSON.stringify(vtaUtil);
		let headers = new HttpHeaders().set('Content-Type','application/json');

		return this._http.post(this.url+'vta_rptvtautil', json, {headers: headers}); 
	} 
}