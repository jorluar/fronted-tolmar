import { Component, OnInit, ViewChild, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { VentaService } from '../../core/services/pos-services/venta.service';
import { CompanyService } from 'src/app/core/services/pos-services/company.service';
import { AdvancedService } from './advanced.service';
import { AdvancedServicec } from './advancedc.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { Venta } from '../../core/models/pos.models/venta';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import * as pdfMake from "pdfmake/build/pdfmake";
import * as pdfFonts from 'pdfmake/build/vfs_fonts';

(<any>pdfMake).vfs = pdfFonts.pdfMake.vfs;

interface DataVenta {
  codigo: string;
  nombre: string;
  cantidad: number;
  almacen: string
}
type TableRow = [string, string, number, string]
@Component({
  selector: 'app-cobro-caja',
  templateUrl: './cobro-caja.component.html',
  styleUrls: ['./cobro-caja.component.scss'],
  providers: [UserService, VentaService, CompanyService, AdvancedService, AdvancedServicec, DecimalPipe]
})

export class CobroCajaComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  @ViewChild('content') content;

  DetVtaFrGr: FormGroup;
  CobVtaFrGr: FormGroup;
  cajaFrGr: FormGroup;
  devtaFrGr: FormGroup;
  DetTkVtaFrGr: FormGroup;
  // bread crumb items
  breadCrumbItems: Array<{}>;
  public userLocStr;
  public token;
  idlogusr: number; dvCobro:boolean; vpago:boolean; submit:boolean; efcero:boolean; efmenor:boolean; dvtefectivo:boolean; debcredmayor:boolean;
  dvmefdeb:boolean; dvmefcred:boolean; dvmeftrans:boolean; dvtcambio:boolean; efdeb:boolean; efcred:boolean; eftran:boolean; txmixto:string; puntosVta:string;
  efdebm:boolean; efcredm:boolean; eftranm:boolean; efmayor:boolean; idperfil:number; vmonto:boolean; deventa:boolean; factzero:boolean; credPend:boolean;
  totalvta:number; codClient:number; basePuntos:number; numPuntos:number; idsucursal:number;

  // Table data venta  
  vtaData: Venta[];
  tableData: Venta[];
  hideme: boolean[] = [];
  tables$: Observable<Venta[]>;
  total$: Observable<number>;
  vtaDatac: Venta[];
  tableDatac: Venta[];
  tablesc$: Observable<Venta[]>;
  totalc$: Observable<number>;
  hidemec: boolean[] = [];
  userPerm=[]; arrProdmd=[]; arrTipos=[]; arrDeventa=[]; vfactura:string; arrPdf = [];
  
  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _ventaService: VentaService,
    private _companyService: CompanyService,
    private _router: Router,
    public service: AdvancedService,
    public servicec: AdvancedServicec,
    private modalService: NgbModal
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 32);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.idsucursal = this.userLocStr.usr[0].sucursal;
        this.getVentasRg();
        this.getTipos();
        this.getDeventas();
        this.getDataFc();
        this.getVentasCred();
        this.getCompany();
        this.idperfil = this.userLocStr.usr[0].idpf;
        /** Validar si usuario logueado es cajero */
        if(this.idperfil == 1){
          this.getCaja();
        }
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
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'factura de venta', active: true }];
    this.DetVtaFrGr = this.formBuilder.group({
      tbdescuento: [0],
      tbsubtotal: [0],
      tbisv: [0],
      tbtotal: [0]
    });
    this.CobVtaFrGr = this.formBuilder.group({
      fcvta_id: [0],
      fcvta_numero: [''],
      fcvta_tipo:['Contado'],
      tpago: [1],
      tefectivo: [0], 
      tventa: [0],
      tcambio: [0],
      ttdebito: [0],
      ttcredito: [0],
      ttransf: [0],
      fcus_id: [''],
      datasar:['No'],
      cliente:[''],
      cajero: [0],
      puntos: [0],
      idcliente: [0]
    });
    this.cajaFrGr = this.formBuilder.group({
      monto: [0],
      fcus_id:[0]
    });
    this.devtaFrGr = this.formBuilder.group({
      userpago: [0],
      idevta: [0],
      idvta: [0]
    });
    this.DetTkVtaFrGr = this.formBuilder.group({
      detventa: ['']
    });
    this.dvCobro=false; this.vpago=false; this.submit = false; this.efcero=false; this.efmenor=false; this.dvtefectivo = true;
    this.dvmefdeb=false; this.dvmefcred=false; this.dvmeftrans=false; this.dvtcambio=true; this.efdeb=false; this.efcred=false; this.eftran=false;
    this.efdebm=false; this.efcredm=false; this.eftranm=false; this.efmayor=false; this.credPend=false;
    this.debcredmayor=false; this.vmonto=false; this.deventa=false;
  }

  get form() {
    return this.CobVtaFrGr.controls;
  }
  //--Generar PDF de factura de venta cobrada
  vtaPdf(idfv){
    this._ventaService.getVtaCob(idfv).subscribe(
      response => {
        if(response.status == 'Success'){
          let infoventa = response.sale;
          let vcliente = infoventa[0].cliente;
          let vtelef = infoventa[0].telfcli;
          let vdirecc = infoventa[0].direc;
          let vfecha = infoventa[0].fecha;
          let vdesc = infoventa[0].desct;
          let vsubt = infoventa[0].sub;
          let visv = infoventa[0].isv;
          let vtot = infoventa[0].tot;
          let vefec = infoventa[0].efectivo;
          let vcamb = infoventa[0].cambio;

          let arrVtac=[];
          infoventa.map((vta)=>{
            arrVtac.push({codigo: vta.codigo, nombre:vta.producto, cantidad:vta.cant, almacen:vta.almacen});
          });
          this.arrPdf = this.datafVenta(arrVtac)
          this.generaPdf(vcliente, vfecha, vdesc, vsubt, visv, vtot, vefec, vcamb, idfv, vtelef, vdirecc);
        }
      },
      error => {
        console.log(error);
      });
  }
  //--Imprimir ticket de factura de venta-- 
  printTk(idVenta, cop){
    console.log('idvta: ' + idVenta)
    console.log('# copia: ' + cop)
    const formData:FormData = new FormData()
    formData.append('idVenta', idVenta)

    this._ventaService.ticket(formData).subscribe(
      response => {
        console.log('Ticket original! ');
        if(cop == "O"){
          this._ventaService.ticket(formData).subscribe(
            response => {
              console.log('despues de imprimir tiket: ' + JSON.stringify(response))
              console.log('Copia # 1 ');
            },
            error => {
              console.log(error);
            });
        }
      },
      error => {
        console.log(error);
      });
  }
  //--Imprimir ticket de devolución de venta--
  printTkdv(idVenta){
    const formData:FormData = new FormData()
    formData.append('idVenta', idVenta)
    this._ventaService.ticketd(formData).subscribe(
      response => {
        console.log('Ticket de devolución de venta impreso - No. : ' + JSON.stringify(response));
      },
      error => {
        console.log(error);
      });
  }
  //--Consultar ultimo digito de facturacion, sino hay se asigna el id de la factura--//
  getDataFc(){
    this._ventaService.getDatosFc().subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == "Ok"){
            this.CobVtaFrGr.controls.datasar.setValue('Si');
          }else{
            this.CobVtaFrGr.controls.datasar.setValue('No');
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  /**Get Company */
  getCompany(){
    this._companyService.getCompany().subscribe(
      response => {
        if(response.status == 'Success'){
          this.basePuntos = parseFloat(response.company[0].fcco_base_canje);
          this.numPuntos = parseInt(response.company[0].fcco_num_puntos);
        }
      },
      error => {
        console.log(error);
      });
  }
  //--Consultar si hay devoluciones de venta pendientes de pago--//
  getDeventas(){
    this._ventaService.getDeventas(this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == "Ok"){
            this.deventa=true;
            this.arrDeventa = response.sale;
          }else{
            this.deventa=false;
            this.arrDeventa = [];
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  //--Validar si caja ya registro monto inicial--//
  getCaja(){
    this._ventaService.getCaja(this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == "Empty"){
            this.openModal();
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  /** chance monto */
  chmonto(){
    let tmonto = this.cajaFrGr.controls.monto.value;
    if(tmonto > 0 || !tmonto || tmonto == null){
      this.vmonto=false;
    }else{
      this.vmonto=true;
    }
  }
  /** Pagar devolución de venta */
  deVenta(iddev, idvta){
    this.devtaFrGr.controls.userpago.setValue(this.idlogusr)
    this.devtaFrGr.controls.idevta.setValue(iddev)
    this.devtaFrGr.controls.idvta.setValue(idvta)

    //--Text alert
    let vtitle = 'Se procederá al pago de la devolución de la venta!'
    let btnconf = 'Si, devolver pago!' 
    
    //--Validar registro por el usuario--
    const swalWithBootstrapButtons = Swal.mixin({
      customClass: {
        confirmButton: 'btn btn-success',
        cancelButton: 'btn btn-danger ms-2'
      },
      buttonsStyling: false
    });
  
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
          this._ventaService.devtaPago(this.devtaFrGr.value).subscribe(
            response => {
              if(response.status == 'Success'){  
                this.getDeventas();
                swalWithBootstrapButtons.fire(
                  'Pagada!',
                  'La devolución se pago y registró correctamente.!',
                  'success'
                );
                //--Imprimir ticket de devolución
                this.printTkdv(this.devtaFrGr.controls.idevta.value);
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
  /** Guardar registro de caja diario */
  saveCaja(){
    let tmonto = this.cajaFrGr.controls.monto.value;
    if(tmonto <=0 || !tmonto || tmonto==null){
      this.vmonto = true;
      return;
    }else{
      this.vmonto = false;
      this.cajaFrGr.controls.fcus_id.setValue(this.idlogusr)
      //--Text alert
      let vtitle = 'Se procederá a registrar el monto inicial de caja'
      let btnconf = 'Si, registrar caja!' 
      
      //--Validar registro por el usuario--
      const swalWithBootstrapButtons = Swal.mixin({
        customClass: {
          confirmButton: 'btn btn-success',
          cancelButton: 'btn btn-danger ms-2'
        },
        buttonsStyling: false
      });
    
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
            this._ventaService.regcja(this.cajaFrGr.value).subscribe(
              response => {
                if(response.status == 'Success'){  
                  this.modalService.dismissAll();
                  swalWithBootstrapButtons.fire(
                    'Registrado!',
                    'El monto de caja se registró correctamente.!',
                    'success'
                  );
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
  }

  openModal() {
    this.modalService.open(this.content, { centered: true });
  }

  /** Abrir modal para ver detalle de venta */
  largeModal(largeDataModal: any) {
    this.modalService.open(largeDataModal, { size: 'xl', centered: true });
  }

  /** Listar facturas de ventas  registradas*/
  getVentasRg(){
    this._ventaService.getVentaReg(this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          this.vtaData=[];
          if(response.type == 'Ok'){
            this.vtaData = response.sale;
            this.tableData = this.vtaData;
            for (let i = 0; i <= this.tableData.length; i++) {
              this.hideme.push(true);
            }
          }
          this.service.editVta$ = this.vtaData;
          this.tables$ = this.service.tables$;
          this.total$ = this.service.total$;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Listar facturas al crédito pendientes de pago*/
  getVentasCred(){
    this._ventaService.getVentaCred(this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          this.vtaDatac=[];
          if(response.type == 'Ok'){
            this.credPend=true;
            this.vtaDatac = response.sale;
            this.tableDatac = this.vtaDatac;
            for (let i = 0; i <= this.tableDatac.length; i++) {
              this.hidemec.push(true);
            }
            this.servicec.editVta$ = this.vtaDatac;
            this.tablesc$ = this.servicec.tables$;
            this.totalc$ = this.servicec.total$;
          }else{
            this.credPend=false;
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Cobrar venta */
  cobrarVenta(vta){
    this.puntosVta = vta.fcvta_puntos;
    this.totalvta = parseFloat(vta.fcvta_total);
    this.codClient = parseInt(vta.fccl_id);
    let tipovta = vta.fcvta_tipo; this.dvCobro=false;
    this.CobVtaFrGr.controls.fcvta_tipo.setValue(tipovta)
    this.CobVtaFrGr.controls.fcvta_id.setValue(vta.fcvta_id)
    this.CobVtaFrGr.controls.cliente.setValue(vta.cliente)
    this.CobVtaFrGr.controls.idcliente.setValue(this.codClient)
    this.CobVtaFrGr.controls.tventa.setValue(vta.fcvta_total)
    
    //--Validar si hay facturación SAR
    if(this.form.datasar.value == 'No'){
      this.CobVtaFrGr.controls.fcvta_numero.setValue(vta.fcvta_id)
    }

    /*this.dvCobro=true;
    this.CobVtaFrGr.controls.tventa.setValue(vta.fcvta_total)*/
    
    if(tipovta =='Contado'){
      this.dvCobro=true;
    }else{
      this.SubmitVta();
    }
  }
  /** Mostrar detalle de productos en factura de venta específica en modal */
  detVenta(vta){
    let cfecha = this.formatoFecha(2, vta.fcvta_fecha)
    this.vfactura = vta.cliente + ' - ' + cfecha + ' - Venta al: ' + vta.fcvta_tipo;
    this.DetVtaFrGr.controls.tbsubtotal.setValue(vta.vsub)
    this.DetVtaFrGr.controls.tbisv.setValue(vta.visv)
    this.DetVtaFrGr.controls.tbtotal.setValue(vta.vtot)
    this.DetVtaFrGr.controls.tbdescuento.setValue(vta.vdesc)
    this.detProdVta(vta.fcvta_id)
  }
  //--Consultar detalle de productos de la factura de venta específica--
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
  /** Listar tipos/clasificaciones */
  getTipos(){
    this._ventaService.getTipos('Cobro').subscribe(
      response => {
        if(response.status == 'Success'){
          this.arrTipos = response.sale;
        }
      },
      error => {
        console.log(error);
      });
  }
  
  /** Registrar cobro */
  SubmitVta(){;
    let tipofv = this.CobVtaFrGr.controls.fcvta_tipo.value;
    let vform=0;
    let idTpago = this.CobVtaFrGr.controls.tpago.value;
    let toEf = parseFloat(this.CobVtaFrGr.controls.tefectivo.value);
    let tventa = parseFloat(this.CobVtaFrGr.controls.tventa.value);
    let vdebito = parseFloat(this.CobVtaFrGr.controls.ttdebito.value);
    let vcredito = parseFloat(this.CobVtaFrGr.controls.ttcredito.value);
    let vtransf = parseFloat(this.CobVtaFrGr.controls.ttransf.value);
    this.efmenor=false; this.efmayor=false; this.efcero=false; this.efdeb=false; this.efcred=false; this.efdebm=false; this.efcredm=false; this.eftran=false; this.eftranm=false;
    this.debcredmayor=false; this.factzero=false;
  
    if(tipofv == 'Contado'){
      if(idTpago <= 0 || idTpago == null || idTpago == ''){
        this.vpago = true;
        return;
      }else if(idTpago == 1){
        if(!toEf || toEf == null){
          this.efcero = true; 
          return;
        }else if(toEf < tventa ){
          this.efmenor = true; 
          return;
        }else{
          vform = 1;
        }
      }else if(idTpago == 6){
        //--Validar efectivo o t. debito en cero  o mayor al total de la venta--
        if(toEf <=0 || !toEf || toEf == null){
          this.efcero = true;
          return;
        }else if(vdebito <=0 || !vdebito || vdebito == null){
          this.efdeb = true;
          return;
        }else if(toEf > tventa){
          this.efmayor = true;
          return;
        }else if(vdebito > tventa){
          this.efdebm = true;
          return;
        }else{
          let sumix6 = vdebito + toEf;
          if(sumix6 > tventa){
            this.debcredmayor = true;
            this.txmixto = "¡La suma del efectivo con la tarjeta de débito, excede el total de la venta!";
            return;
          }else if(sumix6 < tventa){
            this.debcredmayor = true;
            this.txmixto = "¡La suma del efectivo con la tarjeta de débito, es menor al total de la venta!";
            return;
          }else{
            vform = 1;
          }
        }
      }else if(idTpago == 7){
        //--Validar efectivo o t. credito en cero o mayor al total de la venta--
        if(toEf <=0 || !toEf || toEf == null){
          this.efcero = true;
          return;
        }else if(vcredito <=0 || !vcredito || vcredito == null){
          this.efcred = true;
          return;
        }else if(toEf > tventa){
          this.efmayor = true;
          //this.efmixto='tarjeta de crédito';
          return;
        }else if(vcredito > tventa){
          this.efcredm = true;
          return;
        }else{
          let sumix7 = vcredito + toEf;
          
          if(sumix7 > tventa){
            this.debcredmayor = true;
            this.txmixto = "¡La suma del efectivo con la tarjeta de crédito, excede el total de la venta!";
            return;
          }else if(sumix7 < tventa){
            this.debcredmayor = true;
            this.txmixto = "¡La suma del efectivo con la tarjeta de crédito, es menor al total de la venta!";
            return;
          }else{
            vform = 1;
          }
        }
      }else if(idTpago == 8){
        //--Validar efectivo o transferencia en cero o mayor al total de la venta--
        if(toEf <=0 || !toEf || toEf == null){
          this.efcero = true;
          return;
        }else if(vtransf <=0 || !vtransf || vtransf == null){
          this.eftran = true;
          return;
        }else if(toEf > tventa){
          this.efmayor = true;
          //this.efmixto='transferencia bancaria';
          return;
        }else if(vtransf > tventa){
          this.eftranm = true;
          return;
        }else{
          let sumix8 = vtransf + toEf;

          if(sumix8 > tventa){
            this.debcredmayor = true;
            this.txmixto = "¡La suma del efectivo con la transferencia, excede el total de la venta!";
            return;
          }else if(sumix8 < tventa){
            this.debcredmayor = true;
            this.txmixto = "¡La suma del efectivo con la transferencia, es menor al total de la venta!";
            return;
          }else{
            vform = 1;
          }
        }
      }else if(idTpago == 9){
        //--Validar t. debito y t. credito en cero o mayor al total de la venta--
        if(vdebito <=0 || !vdebito || vdebito == null){
          this.efdeb = true;
          return;
        }else if(vcredito <=0 || !vcredito || vcredito == null){
          this.efcred = true;
          return;
        }else if(vdebito > tventa){
          this.efdebm = true;
          return;
        }else if(vcredito > tventa){
          this.efcredm = true;
          return;
        }else{
          let sumix9 = vdebito + vcredito;
          
          if(sumix9 > tventa){
            this.debcredmayor = true;
            this.txmixto = "¡La suma de la tarjeta de débito con la tarjeta de crédito, excede el total de la venta!";
            return;
          }else if(sumix9 < tventa){
            this.debcredmayor = true;
            this.txmixto = "¡La suma de la tarjeta de débito con la tarjeta de crédito, es menor al total de la venta!";
            return;
          }else{
            vform = 1;
          }
        }
      }else if(idTpago == 10){
        //--Validar t. debito y transferencia en cero o mayor al total de la venta--
        if(vdebito <=0 || !vdebito || vdebito == null){
          this.efdeb = true;
          return;
        }else if(vtransf <=0 || !vtransf || vtransf == null){
          this.eftran = true;
          return;
        }else if(vdebito > tventa){
          this.efdebm = true;
          return;
        }else if(vtransf > tventa){
          this.eftranm = true;
          return;
        }else{
          let sumix10 = vdebito + vtransf;
          
          if(sumix10 > tventa){
            this.debcredmayor = true;
            this.txmixto = "¡La suma de la tarjeta de débito con la transferencia, excede el total de la venta!";
            return;
          }else if(sumix10 < tventa){
            this.debcredmayor = true;
            this.txmixto = "¡La suma de la tarjeta de débito con la transferencia, es menor al total de la venta!";
            return;
          }else{
            vform = 1;
          }
        }
      }else if(idTpago == 11){
        //--Validar t. credito y transferencia en cero o mayor al total de la venta--
        if(vcredito <=0 || !vcredito || vcredito == null){
          this.efcred = true;
          return;
        }else if(vtransf <=0 || !vtransf || vtransf == null){
          this.eftran = true;
          return;
        }else if(vcredito > tventa){
          this.efcredm = true;
          return;
        }else if(vtransf > tventa){
          this.eftranm = true;
          return;
        }else{
          let sumix11 = vcredito + vtransf;
          if(sumix11 > tventa){
            this.debcredmayor = true;
            this.txmixto = "¡La suma de la tarjeta de crédito con la transferencia, excede el total de la venta!";
            return;
          }else if(sumix11 < tventa){
            this.debcredmayor = true;
            this.txmixto = "¡La suma de la tarjeta de crédito con la transferencia, es menor al total de la venta!";
            return;
          }else{
            vform = 1;
          }
        }
      }else{
        vform=1;
      } 
    }else{
      //--Venta al Crédito
      this.CobVtaFrGr.controls.tpago.setValue(12)
      vform=1;
    }
    if(vform==1){
      this.efmenor=false; this.efmayor=false; this.efcero=false; this.efdeb=false; this.efcred=false; this.efdebm=false;
      this.efcredm=false; this.eftran=false; this.eftranm=false; this.debcredmayor=false; this.vpago=false; this.factzero=false;
       
      this.CobVtaFrGr.controls.fcus_id.setValue(this.idlogusr)
      //console.log('data a actualizar: ' + JSON.stringify(this.CobVtaFrGr.value))
      //--Text alert
      let vtitle = 'Se procederá al cobro de la venta'
      let btnconf = 'Si, Cobrar Venta!' 

      //--Validar registro por el usuario--
      const swalWithBootstrapButtons = Swal.mixin({
        customClass: {
          confirmButton: 'btn btn-success',
          cancelButton: 'btn btn-danger ms-2'
        },
        buttonsStyling: false
      });
    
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
            //--Validar si hay facturación SAR--
            if(this.form.datasar.value == 'Si'){
              this._ventaService.getDatosFc().subscribe(
                response => {
                  if(response.status == 'Success'){
                    if(response.type == "Ok"){
                      let numdispon = parseInt(response.sale[0].fcdf_fact_dispon);
                      let patronf = response.sale[0].fcdf_numero;
                      let corractual= parseInt(response.sale[0].fcdf_correlativo);
                      let newcorre = corractual + 1;
                      if(numdispon > 0){
                        let nwfactura = patronf+newcorre;
                        
                        this.form.fcvta_numero.setValue(nwfactura)
                        this.regCobro();
                      }else{
                        this.factzero=true;
                      }
                    }else{
                      this.regCobro();
                    }
                  }
                },
                error => {
                  console.log(error);
                });
            }else{
              this.regCobro();
            }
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
  }
  //--Cobrar la factura y validar datos de facturación SAR
  regCobro(){
    //--Validar registro por el usuario--
    const swalWithBootstrapButtonsg = Swal.mixin({
      customClass: {
        confirmButton: 'btn btn-success',
        cancelButton: 'btn btn-danger ms-2'
      },
      buttonsStyling: false
    });
    // Establecer id de cajero--
    this.form.cajero.setValue(this.idlogusr)

    let cpuntosAcum = (this.totalvta * this.numPuntos) / this.basePuntos;
    var puntosAcum = cpuntosAcum.toFixed(2);
    this.form.puntos.setValue(puntosAcum);

    this._ventaService.updateCb(this.token, this.CobVtaFrGr.value).subscribe(
      response => {
        //console.log('ticket factura: ' + JSON.stringify(response))  
        if(response.status == 'Success'){  
          let idfact = this.CobVtaFrGr.controls.fcvta_id.value;
         
          if(this.puntosVta == 'Si'){
            /**Acumular puntos a Cliente */
            this.regPuntos(puntosAcum);
          }
          swalWithBootstrapButtonsg.fire(
            'Cobrada!',
            'La factura de venta se cobró correctamente.!',
            'success'
          );
          //--Imprimir ticket
          swalWithBootstrapButtonsg
              .fire({
                title: "¿Imprimir?",
                text: '¿Desea imprimir la factura?',
                icon: 'question',
                confirmButtonText: 'Si!',
                cancelButtonText: 'No!',
                showCancelButton: true
              })
              .then(result => {
                if (result.value) {
                  //--Imprimir ticket
                  let detFact = response.detalle;
                  //console.log('ticket factura: ' + JSON.stringify(detFact))
                  this.DetTkVtaFrGr.controls.detventa.setValue(detFact);
                  //console.log("detalle tk: " + JSON.stringify(this.DetTkVtaFrGr.value))
                  this.regFactura(idfact);
                } else if (
                  result.dismiss === Swal.DismissReason.cancel
                ) {
                  this.ngOnInit();
                  swalWithBootstrapButtonsg.fire(
                    'Cancelado',
                    'No se imprime factura.!',
                    'error'
                  );
                }
              });
          //--Actualizar tabla de facturas
          //console.log('actualizar venta')
          this.getVentasRg();
        }
      },
      error => {
        console.log(error);
        this.ngOnInit();
    });
  }
  /**Registrar puntos acumulados del cliente en la venta */
  regPuntos(puntosAcm){
    this._ventaService.savePuntos(this.codClient, puntosAcm).subscribe(
      response => { 
        if(response.status == 'Success'){  
         console.log('...puntos correctamente acumulados...')
        }
      },error => {
          console.log(error);
          this.ngOnInit();
      });
  }
  
  /**Registrar factura en bd local */
  regFactura(idfact){
    this._ventaService.regTicket(this.DetTkVtaFrGr.value).subscribe(
      response => { 
        //console.log('despues de guardar local: ' + JSON.stringify(response))
        if(response.status == 'Success'){  
          // Imprimir ticket //
          this.printTk(idfact, 'O');
          this.ngOnInit();
        }
      },error => {
          console.log(error);
          this.ngOnInit();
      });
  }

  /**Actualizar numero de copias en bd local de caja al reimprimir */
  printCopy(idfact){
    this._ventaService.upCopy(idfact).subscribe(
      response => { 
        if(response.status == 'Success'){  
          // Imprimir ticket //
          this.printTk(idfact, 'C');
        }
      },error => {
          console.log(error);
          this.ngOnInit();
      });
  }

  /** change input tarjeta debito */
  chtardeb(){
    let vdebito = parseFloat(this.CobVtaFrGr.controls.ttdebito.value);
    if(vdebito > 0){
      this.efdeb=false;
    }
  }
  /** change input tarjeta debito */
  chtarcred(){
    let vcredito = parseFloat(this.CobVtaFrGr.controls.ttcredito.value);
    if(vcredito > 0){
      this.efcred=false;
    }
  }
  /** change input tarjeta debito */
  chtransf(){
    let vtransf = parseFloat(this.CobVtaFrGr.controls.ttransf.value);
    if(vtransf > 0){
      this.eftran=false;
    }
  }
  /** change input efectivo */
  chEfectivo(){
    let toEf = parseFloat(this.CobVtaFrGr.controls.tefectivo.value);
    let tventa = parseFloat(this.CobVtaFrGr.controls.tventa.value);
    let tipop = parseInt(this.CobVtaFrGr.controls.tpago.value);
    this.efmenor = false; this.efcero = false;

    if(tipop == 1){
      if(toEf <= 0){
        this.efcero = true; this.efmenor = false;
        this.CobVtaFrGr.controls.tcambio.setValue(0)
      }else if(toEf < tventa){
        this.efmenor = true; this.efcero = false;
        this.CobVtaFrGr.controls.tcambio.setValue(0)
      }else{
        this.efmenor = false; this.efcero = false;
        let tcamb = toEf - tventa;
        this.CobVtaFrGr.controls.tcambio.setValue(tcamb.toFixed(2))
      }
    }
  }
  /** change select tipo de pago */
  chTpago(){
    let tpago = parseInt(this.CobVtaFrGr.controls.tpago.value);
    this.CobVtaFrGr.controls.tefectivo.setValue(0);
    this.CobVtaFrGr.controls.tcambio.setValue(0);
    this.CobVtaFrGr.controls.ttdebito.setValue(0);
    this.CobVtaFrGr.controls.ttcredito.setValue(0);
    this.CobVtaFrGr.controls.ttransf.setValue(0);
    this.dvtefectivo=false; this.dvmefdeb=false; this.dvmefcred=false; this.dvmeftrans = false; this.dvtcambio=false;
    this.efmenor=false; this.efmayor=false; this.efcero=false; this.efdeb=false; this.efcred=false; this.efdebm=false; 
    this.efcredm=false; this.eftran=false; this.eftranm=false; this.debcredmayor=false;

    if(tpago == 1){ //--Efectivo
      this.dvtefectivo = true; this.dvtcambio=true;
    }else if(tpago == 6){ //--Mixto -> Efectivo - Tarjeta débito
      this.dvtefectivo = true; this.dvmefdeb=true;
    }else if(tpago == 7){ //--Mixto -> Efectivo - Tarjeta crédito
      this.dvtefectivo = true; this.dvmefcred=true;
    }else if(tpago == 8){ //--Mixto -> Efectivo - Transferencia Bancaria
      this.dvtefectivo = true; this.dvmeftrans=true;
    }else if(tpago == 9){ //--Mixto -> Tarjeta Débito - Tarjeta Crédito
      this.dvmefdeb = true; this.dvmefcred=true;
    }else if(tpago == 10){ //--Mixto -> Tarjeta Débito - Transferencia Bancaria
      this.dvmefdeb = true; this.dvmeftrans=true;
    }else if(tpago == 11){ //--Mixto -> Mixto -> Tarjeta Crédito - Transferencia Bancaria
      this.dvmefcred=true; this.dvmeftrans = true;
    }
  }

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

  changeValue(i) {
    this.hideme[i] = !this.hideme[i];
  }
  changeValuec(i) {
    this.hidemec[i] = !this.hidemec[i];
  }
  /** Formatear fechas */
  formatoFecha(tp, vfecha) {
    let fecha;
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
    
    let cfecha = vd +'-'+vm+'-'+yy 

    return cfecha
  }

  datafVenta(data: DataVenta[]):TableRow[]{
        return data.map(row=> [row.codigo, row.nombre, row.cantidad, row.almacen])
    }
  
  generaPdf(client, fh, dsc, sub, isv, tot, efec, camb, idfv, telef, direc){
    let vfecha = this.formatoFecha(2, fh)
    var docDefinition = {
      content: [
        {
          columns: [
            {
              margin: [60, 15, 0, 0],
              width: 95,
              height: 90,
              image:'data:image/jpeg;base64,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ABUwNMJ1Zz33b3333rq9gAABr5Lb33337z87XCMrGxWAAAAAAAAAAAAS+Q0byH72H9X33U3DAAAAABDA3X3341772zzyJE3TEAAAAAAAAAwRnws3xrT2n7pz3c+AAAAAAAAAwy7by7fw/wB+AIOf8gvsAAAAAAAAUw1tFVk799t8i9w/oAEEBEIAIM5uxu59Z+529JuEv8pg9AAAAAAAAUa46GAe2996Ce4mAAQ55XFMdcjk9Og+d9eI898/4OHssIAAAAAAAAAQNt10h999999XgAU0rs8Bild999TAQ2+99999sI96y4AAAAAAAAAAAQ1pcu9999998AUmkZW+999d9995oA0d99999tNQZRgAAAAAAAAAAAAAAoU99999fkEgt4Hc999999998RME++999990IAAAAAAAAAAAAAAAAAr99w+9+0A8/wCagffffffffffWIAPP/ffPvTaAAAAAAAAAAAAAAAAAMfeHrPbOvODUnPffffffffffbBAAAvfHtPfaAAAAAAAAAAAAAAAAEJ/afP8AzPBTKBb3333333333333shCn33y32vIAAAAAAAAAAAAAAABR/wBp+o9NophwV9999999919999ttAx+/8r9u3AAAAAAAAAAAAAAAAUf9vVU9coVSwf8AffffffeyXPfffSiCXPhD/fXQAAAAAAAAAAAAAAAFPvffffX6APTPffffffeHPFOOffcbFn/ffffFgAAAAAAAAAAAAAAAFHvffffXaALJPffffffbOQAEKd73uKv/AH33320AAAAAAAAAAAAAAABR333333SgBxPX3333333yAABCw9HCl73333qcAAAAAAAAAAAAAAAAT733331SgD0LT3333331ugAAAAAAQjz3332toAAAAAAAAAAAAAAAADz33332igDBTP3333332lkAAAAAATD333326gAAAAAAAAAAAAAAAAD33333390ABC1T3333333igAAAABSz333328gAAAAAAAAAAAAAAAAC/b33333sQABSzj333333hQAAAAB1f333302AAAAAAAAAAAAAAAAADTX333316wgBDAx3333332QAAAQyz33333qaAAAAAAAAAAAAAAAAABQn333327jYwgDC3rTX32j0AAxtZz33332p4AAAAAAAAAAAAAAAAAACPb337jb35WoAABT30bn0EAD4333zL333+AAAAAAAAAAAAAAAAAADSvz7o157X3xuAAAAAAADAAD9X2+e797/AMb+AAAAAAAAAAAAAAAAAAt/9P4wwwi59smAAAAAAAAAA+8q5wAA0c295IAAAAAAAAAAAAAAAAAr9teAAAAA/wBrNgAAAAAAAAFtPbYAAAAMOPbqAAAAAAAAAAAAAAAAAJfOeAAAAAPHPVQAAAAAAAABNPnQAAAAACfbqAAAAAAAAAAAAAAAAAL/AG/gAAAADrb1eAAAAAAAAAbbz8AAAAACP32gAAAAAAAAAAAAAAAACr230gAABTx7rWAAAAAAAABRXzmgAABTpX2qwAAAAAAAAAAAAAAAAB5/1wQwwx8f2agAAAAAAAABAr2/AwQxov3rqAAAAAAAAAAAAAAAAABArT2x/wD1d95VgAAAAAAAAAA+29sq5kU99LoAAAAAAAAAAAAAAAAAAAUN599999mGoAAAAAAAAAAAQuX999998ZeoAAAAAAAAAAAAAAAAAAAAQ9Ly4jmeAAAAAAAAAAAAAAAU+408aNgAAAAAAAAAAAAAAAAAAAAAAAQgwwwwgAAAAAAAAAAAAAAAAQwgAwwAAAAk5OhAAAAAAAAMMMMMIMMMMMMMMMMMMMMMMMMAAAEMMMMMBMMMMEIMc+08IAAAAAAAppMb+sMc99652ZUE7KF68e99AAAUscqrxCJYDZvILVEoN4AAAAAAAAOtIiork7ga8o4NdK58QUDd+oAAA16B9es9YEFDTE1uiWoAAAAAAAAqs01hD50ho1otXp1t8EpJAAoAR2/pq8X8+IOc9dNUtAcoAAAAAAAYvadykqmONcTr4BVrQQRWDXgxIpVbk80y1El9nWYDdHSd8AAAAAAApaDTXqDTL7zGSCLieLG+b2jSToEqav4dyzG9uHGv3CzzfoAAAAAAAAAAAAAAAAAAAAAAogAAAAAAAAAQwwAAAcwAAAQwgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//aAAwDAQACAAMAAAAQ888AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8888888AAAAAAAAAAAAAAAAAAM8IAgQocMAAAAAAAAAAAAAAAAAAA8888888AAAAAAAAAAAAAAMMMaEOa2UpCX3pLEMAAAAAAAAAAAAAAA8888888AAAAAAAAAAAAAJDDXOOkm2CvvXhWcKgBIIAAAAAAAAAAAA8888888AAAAAAAAAAAAU2ZI2JwkKWhhfleiz3F/V1AAAAAAAAAAAA8888888AAAAAAAAA4Tn3+1g4pEC8nlvLqQPZbauabfoAAAAAAAAAA8888888AAAAAAAAEBMxnX7VWISzhwUMARmMHVNPfC7JAAAAAAAAAA8888888AAAAAAEMAMirbOcBpICJQ9ms/NIQsP4+pBb78MAAAAAAAA8888888AAAAAAp25fMOExA41mbEvzZhjYC6Rm0+8GFuh+/oAAAAAA8888888AAAAApjWljyqvswTQ999Z3S3X9997ya+dtEVlJUnIAAAAA8888888AAAA4+0milW86Fj99999MKwei9999NLiZ46xU93SbAAAAA8888888AAAAp2zoBMcn+v9999998tO00999999tM7ImvGnXUgAAAA8888888AAArc0qd4Az+r99999999qBzB5999999tNaca5Fn8MIAAA8888888AAUezBcJMsKn9999995pNG9vMW9999999pXz8TOASR2AAA8888888AARlZU3MW7bx01999sAyaAAAKdwB399zO+/Bfgfvc7kgAA8888888AAEluNI8zcBh/1153VQwAAAAAQwKd/9SkUz5C0KC3XwxAA8888888MAbAUHcUb1q+6/bG1gAAAAAAAAMI0u6w2syzCkIcwQj+kA8888888AVqvj+kHdbJ8A9lloAEENMIAIMutaqf7c+6ShlmUKdC9eA8888888E5EUVAMS9rEiSDdAAQW72j29VH2/ggsjDR3G9a54ZfXMoA8888888AQPRO0+L99tdDygAUmLXSciMd//uPAQBL9/wDfeXyKagOAAPPPPPPPAAEFqWDXfffdWtgEGDHlg3v/AN977pyADSMH3320a1CoCAADzzzzzzwAAAAD6v3nX3kiQR7T8Qzsb777774f8wS1T33H3nMgAAAADzzzzzzwAAAAC0/1TT3xUCPY8bNr77777776rigCx7/sVS1ugAAAADzzzzzzwAAAAAgNyyEVtrTZsqT77777777776YoABlvyxwdCgAAAADzzzzzzwAAABCx1jxx7LABgdep777777777765YhCiO7x8/JAAAAADzzzzzzwAAABD02LbguOi2zX6777777rN/rb74oACZz3SAVZcAAAADzzzzzzwAAABRz1Qq022hPcX377777r779rv759Yh+MDsM39wAAAADzzzzzzwAAABRT33123agDpX7777766pbwKUZ76yQDz01335UAAAADzzzzzzwAAABR33332lagD/wB/+++++qvbAAQ/VlTQ4U9999/MAAAAA8888888AAAAUV9999pwoAeny++++++eagAAAuVAw5P99998GAAAAA8888888AAAAEs1999tQoA+Iv6++++++voAAAAAAEee9999UQAAAAA8888888AAAAAYd999tQoAgkK2++++++y2AAAAAAEYd999pFoAAAAA8888888AAAAAsV9995c/AAQaSe+++++e9gAAAAAU51999tAIAAAAA8888888AAAAApy9999ZcEAAUGy++++++7WAAAAALI99999FgAAAAA8888888AAAAAkY9999tSkAAQgaf/2+++3LAAAEIAf9999sngAAAAA8888888AAAAAUyx9999MiaEIAw9FL3++i3AAMDOBf9999z+AAAAAA8888888AAAAAAwu99Yv01IviAAAUN7yl1oAAih9/Fg99rjgAAAAAA8888888AAAAA0NyEW8cbi7i8gAAAAAAAwAAvLjidsfyAiVyAAAAAA8888888AAAAA5OjiYwwwSZ5HGAAAAAAAAAANeprwAAkmX7KIAAAAA8888888AAAAA4DT8AAAAA8judAAAAAAAAASyx0gAAAAg57zoAAAAA8888888AAAAAKid4AAAAAs992AAAAAAAAASf42AAAAAAjD1oAAAAA8888888AAAAAbPh4AAAAA+69cgAAAAAAAAAVueAAAAAACDUoAAAAA8888888AAAAAurmyIAAAUkwX+gAAAAAAAAUuiNoAAAU609EsAAAAA8888888AAAAAeuDCKMMMSWFhIAAAAAAAAAQd7M4MEMemr35gAAAAA8888888AAAAAAKJbLp4ULRhmgAAAAAAAAAA6M1tsWS4rDeoAAAAAA8888888AAAAAAUtFVdb9/BNoAAAAAAAAAAAQMSX9zh9NP8AqAAAAAAPPPPPPPAAAAAAAEHcZ5oo1AAAAAAAAAAAAAAABCpgQnUoAAAAAAAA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'
            },
            [
              {
                alignment: 'center',
                width: '*',
                text: 'FERRECAST',
                style: 'header'
              },
              {
                alignment: 'center',
                fontSize: 10,
                width: '*',
                text: 'Jardines, Taulabé, Comayagua, Honduras',
              },
              {
                alignment: 'center',
                fontSize: 10,
                width: '*',
                text: 'Tel. 9301-7078',
              },
              {
                alignment: 'center',
                fontSize: 10,
                width: '*',
                text: 'ferrecast.web@gmail.com',
              },
              {
                alignment: 'center',
                width: '*',
                text: '\nFACTURA DE VENTA DE PRODUCTOS',
                style: 'subheader'
              },
              {
                alignment: 'center',
                fontSize: 10,
                marginTop:5,
                width: '*',
                text: 'No.:'+idfv+' - Fecha: '+vfecha
              },
              {
                alignment: 'center',
                width: '*',
                fontSize: 11,
                text: '\n Cliente: '+client+'    -   Teléfono: ' + telef
              }
            ]
          ]
        },
        {
          margin: [0, 10, 0, 0],
          alignment: 'center',
          fontSize: 8,
          table: {
            widths: [70, 260, 50, 95],
            body: [
              [{text: 'CÓDIGO',fillColor: '#beebd0', bold: true}, {text: 'PRODUCTO',fillColor: '#beebd0', bold: true}, {text: 'CANTIDAD',fillColor: '#beebd0', bold: true}, {text: 'ALMACÉN',fillColor: '#beebd0', bold: true}],
              ...this.arrPdf
            ]
          }
        },
        {
          margin: [0, 10, 0, 0],
          text: '************************************************ ULTIMA LÍNEA ************************************************',
          alignment: 'center',
          fontSize: 9
        },
        {
          margin: [0, 10, 0, 0],
          columns: [
            [
              {
                width: 300,
                text: 'Efectivo: L. ' + efec,
                style: 'smallv'
              },
              {
                width: 300,
                text: 'Cambio: L. ' + camb,
                style: 'smallv'
              }
            ],
            {
              width: 103,
              text: '¡Gracias por su compra!',
              style: 'txthanks'
            },
            [
              {
                text: 'Descuento: L. ' + dsc, marginRight: 10,
                style: 'small'
              },
              {
                text: 'Subtotal: L. ' + sub, marginRight: 10,
                style: 'small'
              },
              {
                text: 'ISV: L. ' + isv, marginRight: 10,
                style: 'small'
              },
              {
                text: 'Total: L. ' + tot, marginRight: 10,
                style: 'small'
              }
            ]
          ]
        },
        {
          margin: [0, 3, 0, 0],
          columns:[
            {
              text: 'Dirección de envío: ',
              style: 'smalld',
              width: 80
            },
            {
              text: direc,
              width: '*',
              fontSize: 9,
              lineHeight: 1.3
            }
          ]
        }
      ],
      styles: {
        header: {
          fontSize: 14,
          bold: true
        },
        subheader: {
          fontSize: 12,
          bold: true
        },
        quote: {
          italics: true
        },
        small: {
          fontSize: 9,
          lineHeight: 1.3,
          alignment: 'right',
          bold: true
        },
        smallv: {
          fontSize: 9,
          lineHeight: 1.3,
          bold: true
        },
        smalld: {
          fontSize: 9,
          bold: true
        },
        txthanks:{
          italics: true,
          marginTop:10,
          fontSize: 10,
          alignment: 'center'
        }
      }
    }
    pdfMake.createPdf(docDefinition).download();      
  }
}
