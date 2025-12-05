import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AdvancedService } from './advanced.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { ClienteService } from 'src/app/core/services/pos-services/cliente.service';
import { ExcelService } from '../../core/services/pos-services/excel.service';
import { RegaliaService } from 'src/app/core/services/pos-services/regalia.service';
import { AlmacenService } from 'src/app/core/services/pos-services/almacen.service';
import { Regalia } from '../../core/models/pos.models/regalia';

@Component({
  selector: 'app-regalias',
  templateUrl: './regalias.component.html',
  styleUrls: ['./regalias.component.scss'],
  providers: [UserService, RegaliaService, ClienteService, AlmacenService, DecimalPipe, AdvancedService]
})
export class RegaliasComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  regaliaFrGr: FormGroup;
  puntosCliFrGr: FormGroup;
  detregaliaFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number; postform:string='New'; txsubmit:string; emptytb:boolean; stockProd:number; dvNoInvt:boolean;
  dvInvt:boolean; dvPuntosm:boolean; vtotal:number; vtotpcj:number; dvExpro:boolean; rdcliente:boolean; dvcanjerg:boolean;
  datosRegalia:string; idsucursal:number;

  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean;
  // Table data
  regaliaData: Regalia[];
  tableData: Regalia[];
  hideme: boolean[] = [];
  tables$: Observable<Regalia[]>;
  total$: Observable<number>;
  userPerm=[]; selectPr=[]; selectCl=[]; arrProducts=[]; selectAlm=[]; selectAlmc=[]; arrRegProd:[];

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _regaliaService: RegaliaService,
    private _clienteService: ClienteService,
    private excelService: ExcelService,
    private _almacenService: AlmacenService,
    private _router: Router,
    public service: AdvancedService,
    private modalService: NgbModal
  ) {
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 61);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.idsucursal = this.userLocStr.usr[0].sucursal;
        this.getRegalias();
        this.getProductosReg();
        this.getClientes();
      }else{
        console.log('no encontrado')
        this._router.navigate(['/dashboard']);
      }
    }else{
			console.log('No existe Token, se redirige al login!')
      localStorage.removeItem('currentUser');
			this._router.navigate(['/account/login']);
		}
   }

  ngOnInit(): void {
    this.postform='New'; this.txsubmit='Regalar Producto'; 
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'Regalía de Productos', active: true }];
    
    this.regaliaFrGr = this.formBuilder.group({
      fcrg_id: [1],
      fcrg_cantidad: [1, [Validators.required, Validators.min(1)]],
      fcpr_id: ['', [Validators.required]],
      fcus_id: [''],
      fccl_id: ['', [Validators.required]],
      fcal_id: ['', [Validators.required]],
      puntosAcum: [0],
      valpuntos: [0],
      puntoscanje: [0],
      totpuntoscanje:[0],
      total: [''],
      totalrg:[0],
      detRegalia:[]
    });
    this.puntosCliFrGr = this.formBuilder.group({
      tpuntos: [0],
      fccl_id: [0],
    });
    this.detregaliaFrGr = this.formBuilder.group({
      total: [0],
      totpuntoscanje: [0],
    });
    this.submit = false; this.emptytb=false; this.selectAlm=[]; this.selectAlmc=[]; this.stockProd=0; this.dvInvt=false; this.dvPuntosm=false;
    this.dvNoInvt=false; this.vtotal=0; this.vtotpcj=0; this.dvExpro=false; this.rdcliente=false; this.dvcanjerg=false; this.arrRegProd=[]; this.arrProducts=[];
  }

  get form() {
    return this.regaliaFrGr.controls;
  }

  get formp() {
    return this.puntosCliFrGr.controls;
  }

  get formd() {
    return this.detregaliaFrGr.controls;
  }

  /** Reporte de regalias de productos en regalía - Exportar a excel */
  expExReg(): void {
    this.excelService.generateExcel(this.regaliaData, 'Reporte_de_Regalías');
  }

  /** Modal detalle de una cotización de compra */
  largeModal(largeDataModal: any) {
    this.modalService.open(largeDataModal, { size: 'xl', centered: true });
  }
  
  /** Change Productos */
  chProd(){
    let idprod = this.form.fcpr_id.value; this.selectAlm=[];
    this.dvInvt=false; this.dvNoInvt=false;  this.dvPuntosm=false; this.dvExpro=false; this.dvcanjerg=false;

    if(idprod > 0){
      let infoPro = this.selectPr.find(({ id }) => id === idprod);
      this.form.valpuntos.setValue(infoPro.valpuntos);
      this.form.puntoscanje.setValue(infoPro.valpuntos);
      this.getAlmacenes(idprod);
      if(this.form.fccl_id.value > 0 && this.form.puntosAcum.value > 0){
        if(this.form.valpuntos.value > this.form.puntosAcum.value){
          this.dvPuntosm=true;
        }else{
          this.dvPuntosm=false;
        }
      }
    }
  }
  /** Detalle de una regalía específica */
  detRegalia(dataReg){
    this.datosRegalia = dataReg.CLIENTE + ' - ' + dataReg.FECHA;
    this.formd.total.setValue(dataReg.TOTAL_REGALIA);
    this.formd.totpuntoscanje.setValue(dataReg.PUNTOS_CANJEADOS);

    this._regaliaService.getRegaliad(dataReg.ID).subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.arrRegProd=response.regalia
          }
        }
      },
      error => {
        console.log(error);
      });
  }

  /** Consultar almacenes de un producto específico */
  getAlmacenes(idpro){
    this._almacenService.getAlmacenProd(idpro, this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.dvInvt=false;
            this.selectAlm = response.almacen;
          }else{
            console.log('No hay almacenes agregados para el producto seleccionado!');
            this.form.fcal_id.setValue('');
            this.dvInvt=true;
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  /**Change cliente */
  chCliente(){
    let idcli = this.form.fccl_id.value;

    if(idcli > 0 ){
      let dataCli = this.selectCl.find(({ id }) => id === idcli);
      let vpuntos = dataCli.puntos;
      this.form.puntosAcum.setValue(vpuntos);
    }else{
      this.form.puntosAcum.setValue(0);
    }
  }
  /** Listar todas las regalías registradas */
  getRegalias(){
    this._regaliaService.getRegalias().subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.regaliaData = response.regalia;
            this.tableData = this.regaliaData;
            for (let i = 0; i <= this.tableData.length; i++) {
              this.hideme.push(true);
            }
            this.service.editRegalia$ = this.regaliaData;
            this.tables$ = this.service.tables$;
            this.total$ = this.service.total$;
          }
        }
      },
      error => {
        console.log(error);
      });
  }

  /** Listar todos los productos asignados en regalía para select */
  getProductosReg(){
    this._regaliaService.getProRegaliasl(this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectPr = response.product;
        }
      },
      error => {
        console.log(error);
      });
  }

  /** Listar todos los clientes */
  getClientes(){
    this._clienteService.getClienteslrg().subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.selectCl = response.customer;
          }else{
            this.selectCl = [];
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  /**Chance cantidad */
  chCant(){
    this.dvInvt=false; this.dvNoInvt=false;  this.dvPuntosm=false; this.dvExpro=false; this.dvcanjerg=false;
    let vpuntospro = parseInt(this.form.valpuntos.value);
    let vcant = parseFloat(this.form.fcrg_cantidad.value);
    let puntAcum = parseFloat(this.form.puntosAcum.value);
    let idalm = parseInt(this.form.fcal_id.value);

    if(vpuntospro > 0 && vcant > 0 && puntAcum > 0){
      let totpuntos = vpuntospro * vcant;
      this.form.puntoscanje.setValue(totpuntos);
      if(totpuntos > puntAcum){
        this.dvInvt=false; this.dvNoInvt=false;  this.dvPuntosm=true; this.dvExpro=false; this.dvcanjerg=false;
      }
      let infoAlm;
      if(idalm > 0){
        infoAlm = this.selectAlm.find(({ id }) => id === idalm);
      }
      let vstock = parseFloat(infoAlm.stock);
      if(vcant > vstock){
        this.dvInvt=false; this.dvNoInvt=true;  this.dvPuntosm=false; this.dvExpro=false; this.dvcanjerg=false;
      }
    }
  }
  
  /**Agregar producto en regalía al detalle de la tabla */
  addProduct(){
    let idpro = parseInt(this.form.fcpr_id.value);
    let exProd=0;
    if(idpro > 0){
      if(this.arrProducts.length > 0){
        let infoPro = this.arrProducts.find(({ id }) => id === idpro);
        if(infoPro){
          //--Prouducto ya está agregado en la tabla
          exProd = 1;
          this.dvExpro=true;
          return;
        }
      }
      if(exProd == 0){
        //--Validar si puntos acumulados ajustan para nuevo canje
        let totpuntosacum = parseInt(this.form.puntosAcum.value);

        this.submit = true;
        let idalmc = parseInt(this.form.fcal_id.value);
        let vpuntospro = parseInt(this.form.valpuntos.value);
        let vcant = parseFloat(this.form.fcrg_cantidad.value);
        let totpuntos = vpuntospro * vcant;
        //--Sumar puntos canje hasta el momento mas puntos canje de actual producto
        let totpcanje = this.vtotpcj + totpuntos;
        if(totpuntosacum >= totpcanje){
          this.dvcanjerg = false;
          this.form.puntoscanje.setValue(totpuntos);
          let infoAlm;
          if(idalmc > 0){
            infoAlm = this.selectAlm.find(({ id }) => id === idalmc);
          }
          let vstock = parseFloat(infoAlm.stock);

          if (this.regaliaFrGr.invalid) {
            return;
          } else if(totpuntos > totpuntosacum){
            this.dvInvt=false; this.dvNoInvt=false;  this.dvExpro=false;
            this.dvPuntosm=true;
              return;
          }else if(vcant > vstock){
            this.dvInvt=false; this.dvPuntosm=false; this.dvExpro=false; this.dvcanjerg=false;
            this.dvNoInvt=true;
          }else {
            this.dvPuntosm=false; this.dvInvt=false; this.dvNoInvt=false; this.dvExpro=false; this.dvcanjerg=false;
            let cantpr = parseFloat(this.form.fcrg_cantidad.value);
            let idpro = parseInt(this.form.fcpr_id.value);
            let infoPro = this.selectPr.find(({ id }) => id === idpro);
            let idprorg = parseInt(infoPro.idpr);

            let vimport = parseFloat(infoPro.precioc) * cantpr;
            this.arrProducts.push({idprg: idprorg, idpro:idpro, codigo: infoPro.codigo, nombre: infoPro.nombre, cantidad: cantpr, precioc: infoPro.precioc, preciov: infoPro.preciov, importe:vimport, almacen:infoAlm.nombre, pcanje:totpuntos, idalm:idalmc});
            this.vtotal += vimport;
            this.vtotpcj += totpuntos;
            this.form.fcpr_id.setValue(0);
            this.form.fcrg_cantidad.setValue(1);
            this.form.fcal_id.setValue(0);
            this.form.puntoscanje.setValue(0);
            this.form.valpuntos.setValue(0);
            let ctotal = 'L. ' + (this.vtotal.toFixed(2));
            this.form.total.setValue(ctotal);
            this.form.totalrg.setValue(this.vtotal.toFixed(2));
            this.form.totpuntoscanje.setValue(this.vtotpcj);
            this.rdcliente=true; this.emptytb=false;
          }
        }else{
          //--Canje supera puntos acumulados
          this.dvcanjerg = true;
        }
      }
    }
  }

  /** Eliminar producto de la tabla temporal */
  delProduct(idx, impt){   
    const swalWithBootstrapButtons = Swal.mixin({
      customClass: {
        confirmButton: 'btn btn-success',
        cancelButton: 'btn btn-danger ms-2'
      },
      buttonsStyling: false
    });

    swalWithBootstrapButtons
      .fire({
        title: '¡Se eliminará el producto de la tabla detalle!',
        text: '¿Desea continuar?',
        icon: 'warning',
        confirmButtonText: 'Si, eliminar producto!',
        cancelButtonText: 'No, cancelar proceso!',
        showCancelButton: true
      })
      .then(result => {
        if (result.value) {     
          let timporte = parseFloat(impt.importe);
          let tpuntos = parseInt(impt.pcanje)     
          this.vtotal -= timporte;
          this.vtotpcj -= tpuntos;
          let ctotal = 'L. ' + this.vtotal.toFixed(2);
          this.form.total.setValue(ctotal)
          this.form.totpuntoscanje.setValue(this.vtotpcj)

          this.arrProducts.splice(idx, 1);
        } 
      });
  }
  saveRegalia(){
    if(this.arrProducts.length > 0){
      this.emptytb=false;
      this.form.fcus_id.setValue(this.idlogusr);
      this.form.detRegalia.setValue(this.arrProducts)

      //--Text alert   
      let  vtitle = 'Se procederá al registro de la regalía';
      let  btnconf = 'Si, Registrar regalía!';
    
      //console.log('data: ' + JSON.stringify(this.regaliaFrGr.value))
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
            //--Registrar regalía
            this._regaliaService.register(this.token, this.regaliaFrGr.value).subscribe(
              response => {
                if(response.status == 'Success'){
                  let puntAcum = parseInt(response.nwpuntos);
                  this.formp.tpuntos.setValue(puntAcum);
                  this.formp.fccl_id.setValue(this.form.fccl_id.value);
                  this.updatePuntos();
                  swalWithBootstrapButtons.fire(
                    'Guardado!',
                    'La regalía se registró correctamente.!',
                    'success'
                  );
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
      this.emptytb=true;
    }
  }
  /** Actualizar puntos acumulados final del cliente */
  updatePuntos(){
    this._regaliaService.updatePuntos(this.puntosCliFrGr.value).subscribe(
      response => {
        if(response.status == 'Success'){
          this.getRegalias();
          this.getClientes();
          this.ngOnInit();
        }
      },
      error => {
        console.log(error);
        this.ngOnInit();
    });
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

}
