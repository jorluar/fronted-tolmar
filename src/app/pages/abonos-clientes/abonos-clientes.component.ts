import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2'; 
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { ExcelService } from '../../core/services/pos-services/excel.service';
import { AdvancedService } from './advanced.service';
import { AdvancedServicef } from './advancedf.service';
import { AdvancedsService } from './advanceds.service';
import { ClienteService } from '../../core/services/pos-services/cliente.service';
import { VentaService } from '../../core/services/pos-services/venta.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { RptAbonosc } from '../../core/models/pos.models/rpt-abonos';
import { RpFacCredpen } from 'src/app/core/models/pos.models/rpt-facredito';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap'; 

@Component({
  selector: 'app-abonos-clientes',
  templateUrl: './abonos-clientes.component.html',
  styleUrls: ['./abonos-clientes.component.scss'],
  providers: [UserService, VentaService, ClienteService, AdvancedService, AdvancedServicef, AdvancedsService, DecimalPipe]
})

export class AbonosClientesComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  @ViewChildren(AdvancedSortableDirective) headersf: QueryList<AdvancedSortableDirective>;
  @ViewChildren(AdvancedSortableDirective) headersp: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  abonoFrGr: FormGroup;
  DetVtaFrGr: FormGroup;
  saldoposFrGr: FormGroup;
  factPendFrGr: FormGroup;
  ctacobFrGr: FormGroup;
  DetTkVtaFrGr: FormGroup;

  public userLocStr; idsucursal:number; totabonosrg:number; totcredrg:number; vmonto:number; totcredprg:number;vacumfactcli:number; namecli:string; totpcli:boolean; credACtualCli:number;
  public token; nclientec:string; vfactura:string; tbCuentasCob:boolean; dvclientes:boolean; vcustomer:boolean; emptyrpt:boolean; dvparamrpt:boolean; totsalpos:number;
  idlogusr: number; vcliente:boolean; vcredito:boolean; vpago:boolean; vpagos:boolean; dvabonoscli:boolean; abnMayor:boolean; factpendcli:boolean;
  vsaldop:boolean; dvabonosposcli:boolean; totfcpen:number; totliquid:number; liqmayor:boolean; dvFactPend:boolean; nfactura:any; submitcb:boolean;
   // bread crumb items
   breadCrumbItems: Array<{}>;
   // Form submition
   submit: boolean;
   submits: boolean;
   // Table data abonos
   abonoscData: RptAbonosc[];
   tableData: RptAbonosc[];
   hideme: boolean[] = [];
   tables$: Observable<RptAbonosc[]>;
   total$: Observable<number>;
  
    // Table data abonos saldo positivo
    abonospData: RptAbonosc[];
    tablespData: RptAbonosc[];
    hidemesp: boolean[] = [];
    tablesp$: Observable<RptAbonosc[]>;
    totalsp$: Observable<number>;

  // Table data facturas al crédito pendientes 
  factcreData: RpFacCredpen[];
  ftableData: RpFacCredpen[];
  fhideme: boolean[] = [];
  ftables$: Observable<RpFacCredpen[]>;
  ftotal$: Observable<number>;

  userPerm=[]; selectCli=[]; arrTipos=[]; arrVentasc=[]; arrCheck=[]; arrProdmd=[]; arrDetVenta=[]; selectClig=[]; arrCredCli=[];

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _clienteService: ClienteService,
    private _ventaService: VentaService,
    private excelService: ExcelService,
    public service: AdvancedService,
    public servicef: AdvancedServicef,
    public servicesp: AdvancedsService,
    private modalService: NgbModal,
    private _router: Router
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar  si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 58);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.idsucursal = this.userLocStr.usr[0].sucursal;
        this.getClientes();
        this.getTipos();
        this.getClientesg();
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
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'Registro de Abonos', active: true }]; this.liqmayor=false; this.tbCuentasCob=false; this.dvclientes=false;
    this.vcliente=false; this.vcredito=false; this.submit = false; this.submits = false; this.vpago=false; this.vpagos=false; this.dvabonoscli=false; this.vacumfactcli=0;
    this.abnMayor=false; this.arrCheck=[]; this.arrProdmd=[]; this.arrDetVenta=[]; this.vsaldop=false; this.dvabonosposcli=false; this.totfcpen=0; this.totliquid=0; this.totsalpos=0;
    this.emptyrpt=false; this.vcustomer=false; this.submitcb=false; this.factpendcli=false; this.dvparamrpt=true; this.totabonosrg=0; this.totcredrg=0; this.totcredrg=0; this.vmonto=0;
    this.namecli=''; this.totpcli=false; this.credACtualCli=0;
    let fecha = this.formatoFechaF(1, '');
    
    this.abonoFrGr = this.formBuilder.group({
      fccl_id: [1],
      fctp_id: [1],
      fcus_id: [0],
      tipoab: ['Abono'],
      creditoActual: [0],
      saldopositivo: [0],
      nwsaldopositivo: [0],
      abono: [0, [Validators.required, Validators.min(1)]],
      observacion: [''],
      facturas: [],
      totaliq: [0],
      idcliente: [0]
    });
    this.DetVtaFrGr = this.formBuilder.group({
      tbdescuento: ['0'],
      tbsubtotal: ['0'],
      tbisv: ['0'],
      tbtotal: ['0'],
      vflete: ['No']
    });
    this.saldoposFrGr = this.formBuilder.group({
      idcliente: ['0'],
      saldopActual: ['0'],
      abono: [0, [Validators.required, Validators.min(1)]],
      fctp_id: [1],
      observacion: [''],
      fcus_id: [0],
      nwsaldo: [0]
    });
    this.factPendFrGr = this.formBuilder.group({
      idfactura: [0],
      saldopos: [0],
      csaldopos: [''],
      vtotalf: [''],
      nwsaldoc: [0],
      totalf: [0],
      idcli: [0],
      fcus_id: [0]
    });
    this.ctacobFrGr = this.formBuilder.group({
      filtro: ['All'],
      fechai: ['2024-07-19', [Validators.required]],
      fechaf: [fecha, [Validators.required]],
      codCli: [1],
      idsuc: this.idsucursal
    });
    this.DetTkVtaFrGr = this.formBuilder.group({
      detventa: ['']
    });
  }

  get form() {
    return this.abonoFrGr.controls;
  }

  get formp() {
    return this.saldoposFrGr.controls;
  }

  get formf() {
    return this.factPendFrGr.controls;
  }

  get formcb() {
    return this.ctacobFrGr.controls;
  }

  /** Reporte de abonos de cliente - Exportar a excel */
  expExAbc(): void {
    this.excelService.generateExcel(this.abonoscData, 'Reporte_de_Abonos');
  }

  /** Reporte de facturas pendientes de pago de cliente - Exportar a excel */ 
  expExFp(): void {
    let arrFacre=[];
    this.factcreData.map((rwfc)=>{
      arrFacre.push({NO_FACTURA:rwfc.NO_FACTURA, FECHA:rwfc.CFECHA, CLIENTE:rwfc.CLIENTE, DESCUENTO:rwfc.DESCUENTO, SUBTOTAL:rwfc.SUBTOTAL, ISV:rwfc.ISV, TOTAL:rwfc.TOTAL });
    });
    this.excelService.generateExcel(arrFacre, 'Reporte_de_Facturas_Pendientes');
  }

  /** Reporte de abonos a favor realizados por el cliente - Exportar a excel */ 
  expExAbpos(): void {
    this.excelService.generateExcel(this.abonospData, 'Reporte_abonos_a_favor_cliente');
  }

  /** Abrir modal para ver detalle de venta */
  largeModal(largeDataModal: any) {
    this.modalService.open(largeDataModal, { size: 'xl', centered: true });
  }

  /**Abrir formulario para pagar factura pendiente */
  showFacp(dataf){
    let vsaldpos = parseFloat(dataf.salpos);
    let vfactura = parseFloat(dataf.ftotal);

    if(vsaldpos >= vfactura){
      this.dvFactPend=true; this.dvparamrpt=false;
      this.formf.idfactura.setValue(dataf.ID)
      this.formf.saldopos.setValue(vsaldpos)
      this.formf.csaldopos.setValue(dataf.csalpos)
      this.formf.vtotalf.setValue(dataf.TOTAL)
      this.formf.totalf.setValue(dataf.ftotal)
      this.formf.idcli.setValue(dataf.idcli)
      this.nfactura = dataf.NO_FACTURA;
    }else{
      this.dvFactPend=false; this.dvparamrpt=true;
      this.formf.saldopos.setValue(0)
      this.formf.csaldopos.setValue('')
      this.formf.vtotalf.setValue('')
      this.formf.totalf.setValue(0)
      this.formf.idcli.setValue(0)
    }
  }
  //--Change select filtro--
  chFiltro(){
    let vfiltro = this.formcb.filtro.value;
    this.namecli='';
    if(vfiltro == 'All'){
      this.dvclientes = false;
      this.formcb.codCli.setValue(0);
    }else {
      this.dvclientes = true;
    }
  }
  /**Liquidar factura pendiente de pago con saldo positivo */
  liqFactura(){
    let vsaldopos = parseFloat(this.formf.saldopos.value)
    let vfacturap = parseFloat(this.formf.totalf.value)
    let nwsaldo = vsaldopos - vfacturap;

    this.formf.nwsaldoc.setValue(nwsaldo)
    this.formf.fcus_id.setValue(this.idlogusr)

    //--Text alert
    let vtitle = 'Se procederá a liquidar la factura seleccionada'
    let btnconf = 'Si, Liquidar Factura!' 
    
    //--Validar cobro--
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
        if (result.value) {
          this._ventaService.liqFactura(this.factPendFrGr.value).subscribe(
            response => {
              if(response.status == 'Success'){
                swalWithBootstrapButtons.fire(
                  'Guardado!',
                  'La factura se liquidó correctamente.!',
                  'success'
                );
              }
              swalWithBootstrapButtons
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
                  this.DetTkVtaFrGr.controls.detventa.setValue(detFact);
                  this.regFactura(this.formf.idfactura.value);
                } else if (
                  result.dismiss === Swal.DismissReason.cancel
                ) {
                  swalWithBootstrapButtons.fire(
                    'Cancelado',
                    'No se imprime factura.!',
                    'error'
                  );
                }
              });
              this.cancelPag();
              this.getFactCredp();
            },
            error => {
              console.log(error);
              this.ngOnInit();
          });
        } else if (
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
  /**Registrar factura en bd local */
  regFactura(idfact){
    this._ventaService.regTicket(this.DetTkVtaFrGr.value).subscribe(
      response => { 
        if(response.status == 'Success'){  
          // Imprimir ticket //
          this.printTk(idfact, 'O');
        }
      },error => {
          console.log(error);
          this.ngOnInit();
      });
  }
  //--Imprimir ticket de factura de venta-- 
  printTk(idVenta, cop){
    const formData:FormData = new FormData()
    formData.append('idVenta', idVenta)

    this._ventaService.ticket(formData).subscribe(
      response => {
        //console.log('Ticket original! ');
        if(cop == "O"){
          this._ventaService.ticket(formData).subscribe(
            response => {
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
  /**Limpiar formulario para pagar factura pendiente */
  cancelPag(){
    this.formf.idfactura.setValue(0)
    this.formf.saldopos.setValue(0)
    this.formf.csaldopos.setValue('')
    this.formf.vtotalf.setValue(0)
    this.formf.nwsaldoc.setValue(0)
    this.formf.idcli.setValue(0)
    this.dvFactPend=false; this.dvparamrpt=true;
  }
  /** Listar todos los clientes activos para select  */ 
  getClientes(){
    this._clienteService.getClienteCred().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectCli = response.customer; 
        }
      },
      error => {
        console.log(error);
      });
  }

  /** Listar todos los clientes activos y que tienen crédito para select */
  getClientesg(){
    this._clienteService.getClienteslc().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectClig = response.customer;
          //console.log('cli: ' + JSON.stringify(this.selectClig))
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

  /** Chance clientes tab abonos */
  chCliente(){
    let vidc = parseInt(this.form.fccl_id.value);
    this.dvabonoscli=false; this.liqmayor=false;
    this.getClientes();
    if(vidc > 0){
      let dataCli = this.selectCli.find(({ id }) => id === vidc);
      this.nclientec = dataCli.nombre;
      this.form.saldopositivo.setValue(dataCli.salpos)
      this.vcredito=true;
      this.getVtasCredCli(dataCli.id);
      this.getAbonosc(dataCli.id);
    }else{
      this.vcredito=false;
      this.form.creditoActual.setValue(0);
      this.form.saldopositivo.setValue(0);
      this.form.fctp_id.setValue(1);
      this.form.abono.setValue(0);
      this.form.observacion.setValue('');
    }
  }

  /** Chance clientes tab saldo positivo */
  chClientesp(){
    let vidc = parseInt(this.formp.idcliente.value);
    this.getClientesg();
    
    if(vidc > 0){
      let dataCli = this.selectClig.find(({ id }) => id === vidc);
      this.nclientec = dataCli.nombre;
      this.formp.saldopActual.setValue(dataCli.salpos)
      this.vsaldop=true;
      
      this.getAbonosposc(dataCli.id);
    }else{
      this.vsaldop=false;
    }
  }

  clcheck(id, event){
    this.liqmayor=false;
    if(event.target.checked){
      this.arrCheck.push(id);
    }else{
      let idx=0;
      this.arrCheck.map((idf)=>{
        if(idf === id){
          this.arrCheck.splice(idx, 1);
          return;
        }
        idx+=1;
      });
    }
    //console.log('result: ' + JSON.stringify(this.arrCheck))
    var totalf=0;
    this.arrCheck.map((factc)=>{
      let dataf = this.arrVentasc.find(({ ID }) => ID === factc);
      totalf += parseFloat(dataf.TOTAL);
    });
    this.form.abono.setValue(totalf);
    this.totliquid=totalf;
    //console.log('total: ' + totalf)
  }
  /** Listar ventas al crédito pendiente de pago de un cliente  */
  getVtasCredCli(idcli){
    this._ventaService.getVtasCreCli(idcli).subscribe(
      response => {
        //console.log('vtacred: ' + JSON.stringify(response))
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.factpendcli=true;
            this.arrVentasc = response.sale;
            let totfac=0, vtotf=0, fminima=0, idx=0;
            let numf = this.arrVentasc.length;
            //console.log('num f: ' + numf)
            this.arrVentasc.map((vtap)=>{
              vtotf=parseFloat(vtap.TOTAL);
              totfac += vtotf;
              if(numf == 1){
                //--Solo una factura
                fminima = vtotf;
              }else{
                //--Mas de una factura
                if(idx > 0){
                  if(vtotf < fminima){
                    fminima = vtotf;
                  }
                }else{
                  fminima=vtotf;
                }
                idx+=1;
              }
            });
            let valPend = parseFloat(totfac.toFixed(2))
            this.totfcpen = valPend
            this.form.creditoActual.setValue(valPend)
          }else{
            this.totfcpen=0;
            this.factpendcli=false;
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  /**Cargar abonos registrados al cliente seleccionado */
  getAbonosc(idcli){
    this._clienteService.getAbCliente(idcli, 'All').subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.dvabonoscli=true;
            this.abonoscData = response.abono;
            let dataAbn = response.abono;
            this.tableData = this.abonoscData;
            for (let i = 0; i <= this.tableData.length; i++) {
              this.hideme.push(true);
            }
            this.service.editRptAbonoc$ = this.abonoscData;
            this.tables$ = this.service.tables$;
            this.total$ = this.service.total$;
            let vtotal=0;
            dataAbn.map((abn)=>{
              this.vmonto=parseFloat(abn.VMONTO)
              vtotal+=parseFloat(abn.VMONTO);
            });
            this.totabonosrg=vtotal;
            this.getTotCredPag(idcli);
          }else{
            this.dvabonoscli=false;
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  //--Cargar total de facturas al crédito pagadas por un cliente específico
  getTotCredPag(idcli){
    this._clienteService.getCredPag(idcli).subscribe(
      response => {
        console.log('resp: ' + JSON.stringify(response))
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            let vpagado = parseFloat(response.sale[0].totalp);
            let vpendiente = parseFloat(response.sale[0].totals);
            this.totcredrg = vpagado;
            this.totcredprg = vpendiente;
            let totcredito = this.totcredprg + this.totcredrg;
            this.totsalpos=0;
            console.log('total credito: ' + totcredito)
            console.log('total abono: ' + this.totabonosrg)
            if(this.totabonosrg > totcredito){
              this.totsalpos=this.totabonosrg - totcredito;
            }
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  /**Cargar abonos positivos registrados al cliente seleccionado */
  getAbonosposc(idcli){
    this._clienteService.getAbCliente(idcli, 'ABF').subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.dvabonosposcli=true;
            this.abonospData = response.abono;
            this.tablespData = this.abonospData;
            for (let i = 0; i <= this.tablespData.length; i++) {
              this.hidemesp.push(true);
            }
            this.servicesp.editRptAbonoc$ = this.abonospData;
            this.tablesp$ = this.servicesp.tables$;
            this.totalsp$ = this.servicesp.total$;
          }else{
            this.dvabonosposcli=false;
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  //--Obtener crédito actual de un cliente--//
  credCli(num, credAct){
    //console.log('dataf: ' + JSON.stringify(credAct))
    let codClicre=0, vfact=0;
    if(num == 1){
      codClicre = parseInt(this.formcb.codCli.value);
      let datacli = this.selectClig.find(({ id }) => id === codClicre);
      this.namecli = "de: "+datacli.nombre;
      this.credACtualCli=datacli.credact;
    }else{
      vfact = credAct.ftotal;
      codClicre = credAct.idcli;
    }
    
    //console.log('codigo: '+codClicre)
    this._clienteService.getDataCred(codClicre).subscribe(
    response => {
      if(response.status == 'Success'){
        let vacum=0;
        if(response.type == 'Ok'){
          vacum = parseFloat(response.sale[0].total);
        }
        this.vacumfactcli=vacum;
        //console.log('acum: ' + vacum)
        if(num == 2){
          //--Validar que el total de facturas pendientes nuevo, sea igual o mayor al credito actual del cliente
          let nwacumfactcli = vacum - vfact;
          let credActual = parseFloat(credAct.credact);
          
          const swalWithBootstrapButtons = Swal.mixin({
            customClass: {
              confirmButton: 'btn btn-success',
              cancelButton: 'btn btn-danger ms-2'
            },
            buttonsStyling: false
          });
          let vtitle = 'Se procederá a liquidar la factura seleccionada'
          let btnconf = 'Si, Liquidar Factura!' 
          if(nwacumfactcli >= credActual){
            //--Se procede a liquidar factura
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
              if (result.value) {
                this._ventaService.liquidaFaturav(credAct.ID).subscribe(
                  response => {
                    if(response.status == 'Success'){
                      swalWithBootstrapButtons.fire(
                        'Guardado!',
                        'La factura se liquidó correctamente.!',
                        'success'
                      );
                      this.getFactCredp();
                    }
                  },
                    error => {
                      console.log(error);
                      this.ngOnInit();
                  });
                } else if (
                  result.dismiss === Swal.DismissReason.cancel
                ) {
                  swalWithBootstrapButtons.fire(
                    'Cancelado',
                    'No se registraron los datos.!',
                    'error'
                  );
                }
              });
          }else{
            //--factura no se puede liquidar porque excede el credito actual del cliente
            swalWithBootstrapButtons.fire(
              '¡No se puede liquidar!',
              '¡Factura no se puede liquidar ya que excede el crédito actual del cliente.!',
              'warning'
            );
          }
        }
      }
    },
    error => {
      console.log(error);
    });
  }
  /**Cargar facturas al crédito pendientes de pago */
  getFactCredp(){
    this.submitcb=true;
    if (this.ctacobFrGr.invalid) {
      return;
    }else if(this.formcb.filtro.value == 'Específico' && this.formcb.codCli.value == ''){
      this.vcustomer=true;
    }else{
      this.submitcb=false; this.vcustomer=false;
      this._ventaService.getFactCredp(this.ctacobFrGr.value).subscribe(
        response => {
          if(response.status == 'Success'){
            if(response.type == 'Ok'){
              this.tbCuentasCob=true; this.emptyrpt=false;
              this.factcreData = response.sale;
              this.arrCredCli = response.sale;
              this.ftableData = this.factcreData;
              for (let i = 0; i <= this.ftableData.length; i++) {
                this.fhideme.push(true);
              }
              this.servicef.editRptFc$ = this.factcreData;
              this.ftables$ = this.servicef.tables$;
              this.ftotal$ = this.servicef.total$;
              if(this.formcb.filtro.value == 'Específico'){
                this.totpcli=true; let vcredf=0, acumfc=0;
                this.arrCredCli.map((datacred)=>{
                  vcredf=parseFloat(datacred.ftotal);
                  acumfc+=vcredf;
                });
                this.vacumfactcli=acumfc;
              }else{
                this.totpcli=false;
              }
            }else{
              this.tbCuentasCob=false;
              this.emptyrpt=true;
            }
          }
        },
        error => {
          console.log(error);
        });
    }
  }
  /**blur monto */
  blValor(){
    let vmonto = parseFloat(this.form.abono.value)
    let vsaldo = parseFloat(this.form.creditoActual.value)
    if(vmonto <= vsaldo){
      this.abnMayor=false;
    }else{
      this.abnMayor=true;
    }
  }
  /** Registrar abonos */
  regAbono(){
    this.submit = true;
    let vabonof = parseFloat(this.form.abono.value);
    let difValor = parseFloat(this.form.creditoActual.value) - vabonof;
    let salFavb = parseFloat(this.form.saldopositivo.value); //--saldo positivo actual del cliente
    let totsafav = vabonof + salFavb;
    //console.log('total liquidar: ' + this.totliquid)
    if (this.abonoFrGr.invalid) {
      return;
    } else if(this.form.fctp_id.value==0 || this.form.fctp_id.value==''){
      this.vpago=true;
      return;
    }else if(difValor < 0){
      this.abnMayor=true;
      return;
    }else if(this.totliquid > totsafav){ 
      this.liqmayor=true;
      return;
    }else {
      this.vpago=false; this.submit=false; this.abnMayor=false; this.liqmayor=false;
      this.form.fcus_id.setValue(this.idlogusr);
      this.form.facturas.setValue(this.arrCheck);

      let totalf=0;
      this.arrCheck.map((factc)=>{
        let dataf = this.arrVentasc.find(({ ID }) => ID === factc);
        totalf += parseFloat(dataf.TOTAL);
      });
      this.form.totaliq.setValue(totalf); //--Total a rebajar del saldo del cliente
      /*console.log('totalf: ' + totalf)
      console.log('totliquid: ' + this.totliquid)
      console.log('totsafav: ' + totsafav)
      console.log('vabonof: ' + vabonof)*/
      let difsaldopos=0;
      if(vabonof < this.totliquid){
        //--Se pagan facturas abonando mas saldo a favor
        difsaldopos = totsafav - this.totliquid;
      }else if(vabonof == this.totliquid){
        //--Se paga(n) factura(s) con el valor del abono actual sin tocar saldo a favor
        difsaldopos = salFavb;
      }else if(vabonof > this.totliquid){
        //--Abono actual mayor al total de facturas pendientes checadas
        difsaldopos = totsafav - this.totliquid;
      }
      this.form.nwsaldopositivo.setValue(difsaldopos);

      //console.log('new saldo: ' + difsaldopos)

      if(this.totliquid > 0){
        //--Se pagan facturas pendientes
        this.form.tipoab.setValue('Abono')
      }else{
        //--No se pagan facturas pendientes
        this.form.tipoab.setValue('Abono Positivo')
      }
      //console.log('abno save: ' + JSON.stringify(this.abonoFrGr.value))
      //--Text alert
      let vtitle = 'Se procederá al registro del abono'
      let btnconf = 'Si, Registrar abono!' 
      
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
          if (result.value) {
            //--Enviar post con la información ingresada del abono
           
            this._clienteService.regAbono(this.abonoFrGr.value).subscribe(
              response => {
                if(response.status == 'Success'){
                  swalWithBootstrapButtons.fire(
                    'Guardado!',
                    'El abono se registró correctamente.!',
                    'success'
                  );
                }
                this.ngOnInit();
                this.getClientes();
              },
              error => {
                console.log(error);
                this.ngOnInit();
            });
          } else if (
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

  clkTb1(){
    this.getClientes();
    this.ngOnInit();
  }

  clkTb2(){
    this.ngOnInit();
  }

  clkTb3(){
    this.getClientesg();
    this.ngOnInit();
  }

  /** Registrar saldo a favor del cliente */
  regSaldo(){
    this.submits = true;
    let nwsaldo = parseFloat(this.formp.saldopActual.value) + parseFloat(this.formp.abono.value);
    
    if (this.saldoposFrGr.invalid) {
      return;
    } else if(this.formp.fctp_id.value==0 || this.formp.fctp_id.value==''){
      this.vpagos=true;
      return;
    } else {
      this.vpagos=false; this.submits=false;
      this.formp.fcus_id.setValue(this.idlogusr);

      this.formp.nwsaldo.setValue(nwsaldo);

      //--Text alert
      let vtitle = 'Se procederá al registro del abono'
      let btnconf = 'Si, Registrar abono!' 
      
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
          if (result.value) {
            //--Enviar post con la información ingresada del abono
            this._clienteService.regSaldo(this.saldoposFrGr.value).subscribe(
              response => {
                if(response.status == 'Success'){
                  swalWithBootstrapButtons.fire(
                    'Guardado!',
                    'El abono se registró correctamente.!',
                    'success'
                  );
                }
                this.getClientesg();
                this.ngOnInit();
              },
              error => {
                console.log(error);
                this.ngOnInit();
            });
          } else if (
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
  /** Mostrar detalle de productos en factura de venta específica en modal */
  detVenta(vta){
    let cfecha = this.formatoFechaF(2, vta.FECHA)
    this.vfactura = vta.CLIENTE + ' - ' + cfecha + ' - Venta al Crédito No. '+vta.NO_FACTURA;
    this.DetVtaFrGr.controls.tbsubtotal.setValue(vta.SUBTOTAL)
    this.DetVtaFrGr.controls.tbisv.setValue(vta.ISV)
    this.DetVtaFrGr.controls.tbtotal.setValue(vta.TOTAL)
    this.DetVtaFrGr.controls.tbdescuento.setValue(vta.DESCUENTO)
    let vfle = vta.fcvta_flete, txflete='';
    if(vfle == 0){
      txflete='No';
    }else{
      txflete='Si';
    }
    this.DetVtaFrGr.controls.vflete.setValue(txflete);
   
    this._ventaService.getVentad(vta.ID).subscribe(
      response => {
        if(response.status == 'Success'){
          //--Detalle en modal
          this.arrProdmd = response.sale;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Listar detalle de venta por ID */
  getDetVta(idvta, numf){
    this._ventaService.getDetVta(idvta).subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.arrDetVenta = response.sale;
            let arrDfact=[];
            this.arrDetVenta.map((rwfc)=>{
              arrDfact.push({NO_FACTURA: rwfc.NO_FACTURA, FECHA:rwfc.cfecha, CLIENTE:rwfc.CLIENTE, CODIGO:rwfc.CODIGO, PRODUCTO:rwfc.PRODUCTO, CANTIDAD:rwfc.CANTIDAD, PRECIO_VENTA: rwfc.PRECIO, IMPORTE:rwfc.IMPORTE, ALMACEN: rwfc.almacen });
            });
            this.excelService.generateExcel(arrDfact, 'Detalle de Factura No.'+ numf);
          }else{
            this.arrDetVenta=[];
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  onSort({ column, direction }: SortEvent) {
    this.headers.forEach(header => {
      if (header.sortable !== column) {
        header.direction = '';
      }
    });
    this.service.sortColumn = column;
    this.service.sortDirection = direction;
  }
  onSortsp({ column, direction }: SortEvent) {
    this.headersp.forEach(header => {
      if (header.sortable !== column) {
        header.direction = '';
      }
    });
    this.servicesp.sortColumn = column;
    this.servicesp.sortDirection = direction;
  }
  onSortf({ column, direction }: SortEvent) {
    this.headersf.forEach(header => {
      if (header.sortable !== column) {
        header.direction = '';
      }
    });
    this.servicef.sortColumn = column;
    this.servicef.sortDirection = direction;
  }

  changeValue(i) {
    this.hideme[i] = !this.hideme[i];
  }
  changeValuef(i) {
    this.fhideme[i] = !this.fhideme[i];
  }
  formatoFecha(vfecha) {
    let fecha = new Date(vfecha);
    let yy = fecha.getFullYear()
    let dd = fecha.getDate()
    let mm = fecha.getMonth() + 1

    let vd = dd < 10 ? '0'+dd : dd
    let vm = mm < 10 ? '0'+mm : mm

    let cfecha = vd +'/'+vm+'/'+yy 

    return cfecha
  }
  /** Formatear fechas */
  formatoFechaF(tp, vfecha) {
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
    
    let cfecha='';
    if(tp == 1){
      cfecha = yy +'-'+vm+'-'+vd;
    }else{
      cfecha = vd +'-'+vm+'-'+yy;
    }

    return cfecha
  }
}