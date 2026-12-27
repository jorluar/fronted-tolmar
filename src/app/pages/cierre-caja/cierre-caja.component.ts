import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { ChartType } from './saas.model';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { dataDona, dataDonac } from './data';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { AdvancedService } from './advanced.service';
import { AdvancedServicecv } from './advancedcv.service'; 
import { VentaService } from '../../core/services/pos-services/venta.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { InGaService } from '../../core/services/pos-services/ingreso-gasto';
import { Cierre } from '../../core/models/pos.models/cierre';
import { Venta } from '../../core/models/pos.models/venta';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { IngresoGasto } from 'src/app/core/models/pos.models/ingreso-gasto';

@Component({
  selector: 'app-cierre-caja',
  templateUrl: './cierre-caja.component.html',
  styleUrls: ['./cierre-caja.component.scss'],
  providers: [UserService, VentaService, InGaService, DecimalPipe, AdvancedServicecv, AdvancedService]
})
export class CierreCajaComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  @ViewChildren(AdvancedSortableDirective) headerscv: QueryList<AdvancedSortableDirective>;
  DetVtaFrGr: FormGroup;
  CierreVtaFrGr: FormGroup;
  CajeroVtaFrGr: FormGroup;
  // bread crumb items
  breadCrumbItems: Array<{}>;
  public userLocStr;
  public token;
  salesAnalyticsDonutChart: ChartType;
  salesAnalyticsDonutChartc: ChartType; cjcontado:boolean; cjcredito:boolean; idsucursal:number;
  idlogusr: number; vfactura:string; dvcierre:boolean; dvregCierre:boolean; detCajero:boolean; vfechac:string; deventa:boolean; dvAbonos:boolean;
  cajero1:string; cajero2:string; cajero3:string; cajero4:string; vcaja1:number; vcaja2:number; vcaja3:number; vcaja4:number; vtotabn:any;
  cajeroc1:string; cajeroc2:string; cajeroc3:string; cajeroc4:string; vcajac1:number; vcajac2:number; vcajac3:number; vcajac4:number;
  dvcaja1:boolean; dvcaja2:boolean; dvcaja3:boolean; dvcaja4:boolean; dvcajac1:boolean; dvcajac2:boolean; dvcajac3:boolean; dvcajac4:boolean;
  userPerm=[]; arrDeventa=[]; 

  // Table data venta
  cierrevData: Cierre[];
  tableData: Cierre[];
  hideme: boolean[] = [];
  tables$: Observable<Cierre[]>;
  total$: Observable<number>;

  // Table data venta
  vtaData: Venta[];
  tableDatacv: Venta[];
  hidemecv: boolean[] = [];
  tablescv$: Observable<Venta[]>;
  totalcv$: Observable<number>;

  arrProdmd=[]; arrAbonos=[];

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _ventaService: VentaService,
    private _ingasto: InGaService,
    private _router: Router,
    public service: AdvancedService,
    public servicecv: AdvancedServicecv,
    private modalService: NgbModal
  ) {
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    this.idsucursal = this.userLocStr.usr[0].sucursal;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 33);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getDeventas();
        this.revCierreVentas();
        this.getCaja();
        this.getInversion();
        this.getTotCajero(1, '');
        this.getAbonosCj();
        this._fetchData();
        this._fetchDatac();
      }else{
        this._router.navigate(['/dashboard']);
      }
    }else{
			console.log('No existe Token, se redirige al login!')
      localStorage.removeItem('currentUser');
			this._router.navigate(['/account/login']);
		}
   }

  ngOnInit(): void {
    this.dvcierre=false; this.dvregCierre=false; this.detCajero=false; this.deventa=false; this.dvAbonos=false;
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'factura de venta', active: true }];
    this.DetVtaFrGr = this.formBuilder.group({
      tbdescuento: [0],
      tbsubtotal: [0],
      tbisv: [0],
      tbtotal: [0] 
    });
    this.CajeroVtaFrGr = this.formBuilder.group({
      caja2: [0],
      caja3: [0],
      caja4: [0],
      caja5: [0],
      caja6: [0]
    });
    this.CierreVtaFrGr = this.formBuilder.group({
      tventa: [0],
      tpago: [1],
      tcontado: [0],
      tcredito: [0],
      tefectivo: [0],
      ttarjdeb: [0],
      ttarjcred: [0],
      ttransf: [0],
      tcheque: [0],
      tcaja: [0],
      tcompras: [0],
      idcajaini: [0],
      fcus_id: [''],
      tovta: [0],
      toefec: [0],
      todeb: [0],
      tocred: [0],
      totran: [0],
      tocheq: [0],
      tdevoluc: [0]
    });
    this.cajero1=""; this.cajero2=""; this.cajero3=""; this.cajero4="";
    this.vcaja1=0; this.vcaja2=0; this.vcaja3=0; this.vcaja4=0;
    this.cajeroc1=""; this.cajeroc2=""; this.cajeroc3=""; this.cajeroc4="";
    this.vcajac1=0; this.vcajac2=0; this.vcajac3=0; this.vcajac4=0;
  }

  get form() {
    return this.CierreVtaFrGr.controls;
  }

  get formc() {
    return this.CajeroVtaFrGr.controls;
  }

  /** Abrir modal para ver detalle de venta */
  largeModal(largeDataModal: any) {
    this.modalService.open(largeDataModal, { size: 'xl', centered: true });
  }
  /** Obtener caja inicial */
  getCaja(){
    this._ventaService.getCaja(this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            let vtotal = parseFloat(response.total);
            let vidcajaini = parseInt(response.idcaja);
            this.form.tcaja.setValue(vtotal.toFixed(2))
            this.form.idcajaini.setValue(vidcajaini)
          }
        }
      });
  }
  /** Obtener total compras del dia */
  getInversion(){
    this._ingasto.getInvr().subscribe(
      response => {
        if(response.status == 'Success'){
          //console.log('resp: ' + JSON.stringify(response))
          if(response.type == 'Ok'){
            let vtotal = parseFloat(response.total);
            this.form.tcompras.setValue(vtotal.toFixed(2))
          }
        }
      });
  }
  /** Acumulado de abonos por cajero */
  getAbonosCj(){
    this._ventaService.abonosCajero(this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.dvAbonos=true;
            this.arrAbonos=response.abono;
            let totab=0;
            this.arrAbonos.map((vabn)=>{
              totab += parseFloat(vabn.total);
            });
            this.vtotabn = totab.toFixed(2);
          }else{
            this.dvAbonos=false;
            this.arrAbonos=[];
          }
        }
      });
  }
  /** Obtener total vendido por cajero */
  getTotCajero(md, vfecha){
    let fechar; 
    if(md == 1){
      fechar = this.formatoFecha(1, '', 2);
    }else{
      fechar = this.formatoFecha(2, vfecha, 2);
      this.detCajero=true;
      this.vfechac = this.formatoFecha(2, vfecha, 1)
    }
    //console.log('fecha cajero: ' + fechar) 
    this._ventaService.getVtaCajero(fechar, this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok1' || response.type == 'Ok2'){
            this.cjcontado=true;
            let vtotal = response.sale; this.dvcaja1=true;
            let ncaja = 1, ncajero='', total=0;
            vtotal.map((data)=>{
              ncajero = data.cajero;
              total = parseFloat(data.total);
              if(ncaja == 1){
                this.cajero1 = ncajero;
                this.vcaja1 = total;
                dataDona.series[0] = total;
                dataDona.labels[0] = ncajero;
              }else if(ncaja == 2){
                this.cajero2 = ncajero; 
                this.vcaja2 = total; this.dvcaja2=true;
                dataDona.series[1] = total;
                dataDona.labels[1] = ncajero;
              }else if(ncaja == 3){
                this.cajero3 = ncajero; 
                this.vcaja3 = total; this.dvcaja3=true;
                dataDona.series[2] = total;
                dataDona.labels[2] = ncajero;
              }else if(ncaja == 4){
                this.cajero4 = ncajero; 
                this.vcaja4 = total; this.dvcaja4=true;
                dataDona.series[3] = total;
                dataDona.labels[3] = ncajero;
              }
              ncaja+=1;
            });
            
            if(response.type == 'Ok1'){
              this.cjcredito=true;
              let vtotalc = response.salec; this.dvcajac1=true;
              let ncajac = 1, ncajeroc='', totalc=0;
              vtotalc.map((data)=>{
                ncajeroc = data.cajero;
                totalc = parseFloat(data.total);
                if(ncajac == 1){
                  this.cajeroc1 = ncajeroc;
                  this.vcajac1 = totalc;
                  dataDonac.series[0] = totalc;
                  dataDonac.labels[0] = ncajeroc;
                }else if(ncajac == 2){
                  this.cajeroc2 = ncajeroc; 
                  this.vcajac2 = totalc; this.dvcajac2=true;
                  dataDonac.series[1] = totalc;
                  dataDonac.labels[1] = ncajeroc;
                }else if(ncajac == 3){
                  this.cajeroc3 = ncajeroc; 
                  this.vcajac3 = totalc; this.dvcajac3=true;
                  dataDonac.series[2] = totalc;
                  dataDonac.labels[2] = ncajeroc;
                }else if(ncajac == 4){
                  this.cajeroc4 = ncajeroc; 
                  this.vcajac4 = totalc; this.dvcajac4=true;
                  dataDonac.series[3] = totalc;
                  dataDonac.labels[3] = ncajeroc;
                }
                ncajac+=1;
              });
              this._fetchData();
              this._fetchDatac();
            }
          }else{
            this.dvcaja1=false; this.dvcaja2=false; this.dvcaja3=false; this.dvcaja4=false;
            this.dvcajac1=false; this.dvcajac2=false; this.dvcajac3=false; this.dvcajac4=false;
          }
        }
      });
  }
   //--Consultar si hay devoluciones de venta pagadas al cliente--//
   getDeventas(){
    this._ventaService.getDeventasp(this.idsucursal).subscribe(
      response => {
        //console.log('data dev: ' + JSON.stringify(response))
        if(response.status == 'Success'){
          if(response.type == "Ok"){
            this.deventa=true;
            this.arrDeventa = response.sale;
            var totdev=0;
            this.arrDeventa.map((dventa)=>{
              let vdev = parseFloat(dventa.valor)
              totdev += vdev;
            });
            let totfd = totdev.toFixed(2)
            this.form.tdevoluc.setValue(totfd);
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Verificar si ya se hizo cierre en la fecha actual */
  revCierreVentas(){
    this._ventaService.getCierre(this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          //console.log('CIERRE: ' + JSON.stringify(response))
          if(response.type == 'Ok'){
            //--Cierre del dia ya se realizó
            this.dvcierre=true; this.dvregCierre=false;
            this.cierrevData = response.sale;
            this.tableData = this.cierrevData;
            //console.log('lista: ' + JSON.stringify(this.cierrevData))
            for (let i = 0; i <= this.tableData.length; i++) {
              this.hideme.push(true);
            }
            this.service.uptbCierre$ = this.cierrevData;
            this.tables$ = this.service.tables$;
            this.total$ = this.service.total$;
          }else{
            //--Aun no se ha hecho el cierre del dia
            this.dvcierre=false; this.dvregCierre=true;
            this.getVtadia();
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Listar ventas realizadas en el dia para comprobar antes de cierre */
  getVtadia(){
    this._ventaService.getVentasCb(this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          //console.log('ventas al dia: ' + JSON.stringify(response))
          if(response.type == 'Ok'){
            this.dvcierre=false; this.dvregCierre=true;
            this.vtaData = response.sale;
            this.tableDatacv = this.vtaData;
            for (let i = 0; i <= this.tableDatacv.length; i++) {
              this.hidemecv.push(true);
            }
            this.servicecv.upVta$ = this.vtaData;
            this.tablescv$ = this.servicecv.tables$;
            this.totalcv$ = this.servicecv.total$;

            //--Establecer totales en formulario
            var totf=0, tvta=0, tcont=0, tcred=0, tefec=0, ttdeb=0, ttcred=0, ttrans=0, tcheq=0, tipof='', tipop=0;
            var pagef=0, pagtdeb=0, pagtcred=0, pagtrans=0, pagcheq=0;
            
            /** Recorrer array con las ventas cobradas */
            this.vtaData.map((fvta)=>{
              this.CierreVtaFrGr.controls.tovta.setValue(fvta.fcvta_total)
              totf = parseFloat(this.CierreVtaFrGr.controls.tovta.value); //--Total de la factura
              tipof = fvta.fcvta_tipo; //--Tipo de factura contado/credito
              tipop = fvta.fctp_id; //--Tipo de pago
              
              /** pagos mixtos */
              if(tipop > 5){
                this.CierreVtaFrGr.controls.toefec.setValue(fvta.fcvta_efectivo)
                pagef = parseFloat(this.CierreVtaFrGr.controls.toefec.value);
                this.CierreVtaFrGr.controls.todeb.setValue(fvta.fcvta_tar_debito)
                pagtdeb = parseFloat(this.CierreVtaFrGr.controls.todeb.value);
                this.CierreVtaFrGr.controls.tocred.setValue(fvta.fcvta_tar_credito)
                pagtcred = parseFloat(this.CierreVtaFrGr.controls.tocred.value);
                this.CierreVtaFrGr.controls.totran.setValue(fvta.fcvta_transferencia)
                pagtrans = parseFloat(this.CierreVtaFrGr.controls.totran.value);
                this.CierreVtaFrGr.controls.tocheq.setValue(fvta.fcvta_cheque)
                pagcheq  = parseFloat(this.CierreVtaFrGr.controls.tocheq.value);
              }
              /********************************/
              tvta += totf; //--Sumar venta general

              if(tipof == 'Contado'){
                //--Contado
                tcont += totf;
                //--Validar tipo de pago
                if(tipop == 1){ //--Efectivo
                  tefec += totf;
                }else if(tipop == 2){ //--Tarjeta débito
                  ttdeb += totf;
                }else if(tipop == 3){ //--Tarjeta crédito
                  ttcred += totf;
                }else if(tipop == 4){ //--Transferencia
                  ttrans += totf;
                }else if(tipop == 5){ //--Cheques
                  tcheq += totf;
                }else if(tipop == 6){ //--Mixto -> Efectivo - Tarjeta débito
                  tefec += pagef;
                  ttdeb += pagtdeb;
                }else if(tipop == 7){ //--Mixto -> Efectivo - Tarjeta crédito
                  tefec += pagef;
                  ttcred += pagtcred;
                }else if(tipop == 8){ //--Mixto -> Efectivo - Transferencia Bancaria
                  tefec += pagef;
                  ttrans += pagtrans;
                }else if(tipop == 9){ //--Mixto -> Tarjeta Débito - Tarjeta Crédito
                  ttdeb += pagtdeb;
                  ttcred += pagtcred;
                }else if(tipop == 10){ //--Mixto -> Tarjeta Débito - Transferencia Bancaria
                  ttdeb += pagtdeb;
                  ttrans += pagtrans;
                }else if(tipop == 11){ //--Mixto -> Tarjeta Crédito - Transferencia Bancaria
                  ttcred += pagtcred;
                  ttrans += pagtrans;
                } 
              }else {
                //--Crédito
                tcred += totf;
              }
            });
            /*console.log('total tventa: ' + tvta)
            console.log('total tcontado: ' + tcont)
            console.log('total tcredito: ' + tcred)
            console.log('total tefectivo: ' + tefec)
            console.log('total tdebito: ' + ttdeb)
            console.log('total tcredito: ' + ttcred)
            console.log('total ttransf: ' + ttrans)
            console.log('total cheque: ' + tcheq)*/
            /** Set totales en formulario */
            this.CierreVtaFrGr.controls.tventa.setValue(tvta.toFixed(4));
            this.CierreVtaFrGr.controls.tcontado.setValue(tcont.toFixed(4));
            this.CierreVtaFrGr.controls.tcredito.setValue(tcred.toFixed(4));
            this.CierreVtaFrGr.controls.tefectivo.setValue(tefec.toFixed(4));
            this.CierreVtaFrGr.controls.ttarjdeb.setValue(ttdeb.toFixed(4));
            this.CierreVtaFrGr.controls.ttarjcred.setValue(ttcred.toFixed(4));
            this.CierreVtaFrGr.controls.ttransf.setValue(ttrans.toFixed(4));
            this.CierreVtaFrGr.controls.tcheque.setValue(tcheq.toFixed(4));
            //------------------------------------------------------//
          }else{
            console.log('No hay cierre diario ni ventas cobradas.')
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Mostrar detalle de productos en factura de venta específica en modal */
  detVenta(vta){
    let cfecha = this.formatoFecha(2, vta.fcvta_fecha, 1)
    this.vfactura = vta.cliente + ' - ' + cfecha + ' - Venta al: ' + vta.fcvta_tipo;
    this.DetVtaFrGr.controls.tbsubtotal.setValue(vta.vsub)
    this.DetVtaFrGr.controls.tbisv.setValue(vta.visv)
    this.DetVtaFrGr.controls.tbtotal.setValue(vta.vtot)
    this.DetVtaFrGr.controls.tbdescuento.setValue(vta.vdesc)
    this.detProdVta(vta.fcvta_id)
  }
  //--Consultar detalle de produtos de la factura de venta específica--
  detProdVta(idvt){
    this._ventaService.getVentad(idvt).subscribe(
      response => {
        if(response.status == 'Success'){
          this.arrProdmd = response.sale;
        }
      },
      error => {
        console.log(error);
      });
  }
  
  private _fetchData() {
    this.salesAnalyticsDonutChart = dataDona;
  }

  private _fetchDatac() {
    this.salesAnalyticsDonutChartc = dataDonac;
  }
  /** Realizar cierre de venta diario */
  SubmitCierreVta(){
    this.CierreVtaFrGr.controls.fcus_id.setValue(this.idlogusr)
    //--Text alert
    let vtitle = 'Se procederá a realizar el cierre diario de ventas'
    let btnconf = 'Si, Cerrar Ventas!' 

    //--Validar registro por el usuario--
    const swalWithBootstrapButtons = Swal.mixin({
      customClass: {
        confirmButton: 'btn btn-success',
        cancelButton: 'btn btn-danger ms-2'
      },
      buttonsStyling: false
    });
    //console.log('data cierre: ' + JSON.stringify(this.CierreVtaFrGr.value)) 
    swalWithBootstrapButtons
      .fire({
        title: vtitle,
        text: '¿Desea continuar?',
        icon: 'warning',
        confirmButtonText: btnconf,
        cancelButtonText: 'No, cancelar proceso!',
        showCancelButton: true
      })
      .then(result => {
        if(result.value) {
          
          this._ventaService.cierre(this.token, this.CierreVtaFrGr.value).subscribe(
            response => {
              if(response.status == 'Success'){  
                this.revCierreVentas();
                swalWithBootstrapButtons.fire(
                  'Cierre completo!',
                  'Ventas cerradas satisfactoriamente.!',
                  'success'
                );
                this.ngOnInit();
                //--Se revisa si quedaron facturas al credito sin cobrar
                this._ventaService.cierreCred().subscribe(
                  response => {
                    if(response.status == 'Success'){
                      console.log('Cierre completo..!!')
                    }
                  },
                  error => {
                    console.log(error);
                    this.ngOnInit();
                });
              }
            },
            error => {
              console.log(error);
              this.ngOnInit();
          });
        }else if (
          result.dismiss === Swal.DismissReason.cancel
        ) {
          swalWithBootstrapButtons.fire(
            'Cancelado',
            'No se registraron los datos.!',
            'error'
          );
        }
      });
  }
  /** */
  onSort({ column, direction }: SortEvent) {
    // resetting other headers
    this.headers.forEach(header => {
      if (header.sortable !== column) {
        header.direction = '';
      }
    });
    this.service.sortColumn = column;
    this.service.sortDirection = direction;
  }
  onSortcv({ column, direction }: SortEvent) {
    // resetting other headers
    this.headerscv.forEach(header => {
      if (header.sortable !== column) {
        header.direction = '';
      }
    });
    this.service.sortColumn = column;
    this.service.sortDirection = direction;
  }

  changeValue(i) {
    this.hideme[i] = !this.hideme[i];
  }

  changeValuecv(i) {
    this.hidemecv[i] = !this.hidemecv[i];
  }

  /** Formatear fechas */
  formatoFecha(tp, vfecha, formt) {
    let fecha; 
    let cfecha='';
    if(tp == 1){
      fecha = new Date();
    }else{
      fecha = new Date(vfecha);
    }
    let yy = fecha.getFullYear()
    let dd = fecha.getDate()
    let mm = fecha.getMonth() + 1

    let vd = dd < 10 ? '0'+dd : dd
    let vm = mm < 10 ? '0'+mm : mm
    
    if(formt == 1){
      cfecha = vd +'-'+vm+'-'+yy 
    }else{
      cfecha = yy +'-'+vm+'-'+vd
    }

    return cfecha
  }
}
