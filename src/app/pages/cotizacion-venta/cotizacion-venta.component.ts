import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { ProductoService } from '../../core/services/pos-services/producto.service';
import { AlmacenService } from 'src/app/core/services/pos-services/almacen.service';
import { CotizaVentaService } from '../../core/services/pos-services/cotiza-venta.service';
import { AdvancedService } from './advanced.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { CotizaVenta } from '../../core/models/pos.models/cotiza-venta';
import { ClienteService } from 'src/app/core/services/pos-services/cliente.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { global } from 'src/app/core/services/pos-services/api.global';
import * as pdfMake from "pdfmake/build/pdfmake";
import * as pdfFonts from 'pdfmake/build/vfs_fonts'; 

(<any>pdfMake).vfs = pdfFonts.pdfMake.vfs;

pdfMake.fonts = {
  'Roboto' : {
     normal: 'Roboto-Regular.ttf',
     bold: 'Roboto-Medium.ttf',
     italics: 'Roboto-Italic.ttf',
     bolditalics: 'Roboto-Italic.ttf'
  },

  'OpenSans' : {
     normal: 'OpenSans-Regular.ttf',
     bold: 'OpenSans-Medium.ttf',
     italics: 'OpenSans-Italic.ttf',
     bolditalics: 'OpenSans-Italic.ttf'
  }
}

interface DataCotiza {
  codigo: string;
  nombre: string;
  cantidad: number;
  precio: string;
  importe: string;
}
type TableRow = [string, string, number, string, string]

@Component({
  selector: 'app-cotizacion-venta',
  templateUrl: './cotizacion-venta.component.html',
  styleUrls: ['./cotizacion-venta.component.scss'],
  providers: [UserService, ProductoService, CotizaVentaService, ClienteService, AlmacenService, AdvancedService, DecimalPipe]
})
export class CotizacionVentaComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  cotizaVtaFrGr: FormGroup;
  mdVtaFrGr: FormGroup;
  DetcotizaVtaFrGr: FormGroup;
  clienteFrGr: FormGroup;
  edCantFrGr: FormGroup;
  public userLocStr;
  public token;
  public urlimage: string;
  public urlgl: string;
  idlogusr: number; postform:string='New'; txsubmit:string; vsub:number; visv:number; vtot:any; vcotiza:string; vimporte:number; totreb:number;
  exProduct:boolean; dsproducto:string; submitp: boolean; dslinea:string; dvpreciof:boolean; indexp:number; showProd:boolean; rebModal:number;

  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean; vproduct:boolean; vcantv:boolean; vcantm:boolean; vcliente:boolean; emptytb:boolean; dvbutton:boolean; dvclicomp:boolean;
  prodex:boolean; modetalle:boolean; totalf:number; dvEdCtv:boolean; dvident:boolean; dvrtn:boolean; nombrec:string; valmacen:boolean;
  vfcliente:string; fsubtotal:any; fisv:number; ftotal:number; fdescto:number; idPerfil:number; stockProd:number; stockn:boolean; reqClave:boolean;
  claveStandar:boolean; errorClave:boolean; userInc:boolean; dvrebaja:boolean; nempleado:string; tipoVal:boolean=true; emptyDesc:boolean; maxDesc:boolean; margenDs:number; precvtaOrg:number; vnprec:any; dvCantdet:boolean; dvmdstock:boolean; vprecorg:any; empInvt:boolean; dvTipov:boolean; MdPreciof:boolean; dvdescto:boolean; idsucursal:number;
  textim:string;

  // Table data
  cotvtaData: CotizaVenta[];
  tableData: CotizaVenta[];
  hideme: boolean[] = [];
  tables$: Observable<CotizaVenta[]>;
  total$: Observable<number>;
  userPerm=[];
  selectPr=[];
  selectCl=[];
  arrProducts=[];
  arrCotProds=[];
  arrPdf = [];
  selectAlm=[];
  selectProExc=[];

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _productoService: ProductoService,
    private _cotizaVtaService: CotizaVentaService,
    private _clienteService: ClienteService,
    private _almacenService: AlmacenService,
    private _router: Router,
    public service: AdvancedService,
    private modalService: NgbModal
  ) { 
    this.userLocStr = this._userService.getIdentity();

    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      this.urlgl = global.url;
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 27);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.nempleado = this.userLocStr.usr[0].nempleado;
        this.idsucursal = this.userLocStr.usr[0].sucursal;
        this.getProductos();
        this.getClientes();
        this.getPerfUsr(this.idlogusr);
        this.getProductosExDs();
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
    this.postform='New'; this.txsubmit='Registrar cotización';
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'cotización de venta', active: true }];
    
    this.cotizaVtaFrGr = this.formBuilder.group({
      fccv_id: [1],
      fccv_subtotal: ['0'],
      fccv_isv: ['0'],
      fccv_total: ['0'],
      fccv_estado: ['Registrada'],
      fccv_descuento: [0],
      fccl_id: [''],
      fcal_id: [''],
      fcus_id: [''],
      fcpr_id: [''],
      cantidad: [1],
      precio: [0],
      rebaja: [0],
      preciof: [0],
      detCotiza: [],
      modetalle: ['0'],
      pcdescuento: [0]
    });
    this.DetcotizaVtaFrGr = this.formBuilder.group({
      tbsubtotal: ['0'],
      tbisv: ['0'],
      tbtotal: ['0'],
      tbdesc: ['0']
    });
    this.mdVtaFrGr = this.formBuilder.group({
      preciovta: ['', [Validators.required, Validators.min(0)]],
      clave: ['', [Validators.required]],
      usuario: ['', [Validators.required]],
      tipo: ['Valor'],
      porctdesc:[0],
      preciof:[0]
    });
    this.resetFrmcli();
    this.submit = false; this.vproduct=false; this.vcantv=false; this.vcantm=false; this.vcliente=false; this.emptytb=false; this.modetalle=false; this.dvclicomp=false; this.vfcliente=''; this.submitp = false; this.tipoVal=true; this.textim='';
    this.dvbutton=false; this.prodex=false; this.vsub=0; this.visv=0; this.vtot=0; this.arrProducts=[]; this.arrCotProds=[]; this.selectAlm=[]; this.claveStandar=false; this.errorClave=false; this.userInc=false; this.dvrebaja=false; this.maxDesc=false;
    this.vimporte=0; this.totalf=0; this.dvEdCtv=false; this.dvident=false; this.dvrtn=false; this.nombrec=''; this.valmacen=false;
    this.fsubtotal=''; this.fisv=0; this.ftotal=0; this.fdescto=0; this.stockProd=0; this.stockn=false; this.exProduct=false; this.dsproducto=''; this.precvtaOrg=0; this.dvpreciof=false; this.dvCantdet=false; this.dvmdstock=false; this.indexp=0; this.empInvt=false; this.showProd=false; this.dvTipov=false; this.rebModal=0; this.reqClave=true; this.MdPreciof=true; this.totreb=0; this.dvdescto=false;
  }
  //--Reset formulario de clientes--
  resetFrmcli(){
    this.clienteFrGr = this.formBuilder.group({
      fccl_id: [1],
      fccl_primer_nombre: ['', [Validators.required]],
      fccl_segundo_nombre: [''],
      fccl_primer_apellido: ['', [Validators.required]],
      fccl_segundo_apellido: [''],
      fccl_nombre_completo: [''],
      fccl_identidad: [''],
      fccl_rtn: [''],
      fccl_direccion: [''],
      fccl_telefono: [''],
      fccl_correo: ['', Validators.pattern('[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,3}$')],
      fccl_estado: ['Habilitado'],
      fccl_credito: ['No'],
      fccl_limite_credito: [0],
      fccl_credito_actual: [0],
      fccl_credito_disponible: [0],
      fcus_id: ['']
    });
    this.edCantFrGr = this.formBuilder.group({
      cantidad: ['', [Validators.required, Validators.min(0)]],
      idPro: [0],
      idAlmc: [0]
    });
  }
  get form() {
    return this.clienteFrGr.controls;
  }
  get formp() {
    return this.cotizaVtaFrGr.controls;
  }
  get formd() {
    return this.mdVtaFrGr.controls;
  }
  get formed() {
    return this.edCantFrGr.controls;
  }
  
  /** Abrir modal para ver detalle de cotización */
  largeModal(largeDataModal: any) {
    this.modalService.open(largeDataModal, { size: 'xl', centered: true });
  }
  /** Abrir modal de clientes */
  clientModal(xlargeDataModal: any) {
    this.modalService.open(xlargeDataModal, { size: 'xl', centered: true });
  }

  /** Abrir modal para modificar precio de venta */
  pventaModal(xlargeDataModal: any) {
    let idp = this.formp.fcpr_id.value; this.rebModal=0;
    if(idp > 0){
      let dataPro = this.selectPr.find(({ id }) => id === idp);
      this.dsproducto = dataPro.nombre;
      let vpreciov = 0;
      if(this.dvrebaja){
        vpreciov = parseFloat(this.formp.preciof.value);
      }else{
        vpreciov = parseFloat(this.formp.precio.value);
      }
      //let vpreciov = parseFloat(this.formp.precio.value)
      if(vpreciov > 0){
        this.MdPreciof=true;
        this.formd.preciovta.setValue(vpreciov);
        this.formd.preciof.setValue(vpreciov);
        this.formd.porctdesc.setValue(this.margenDs);
        this.formd.usuario.setValue('');
        this.formd.clave.setValue('');
        this.precvtaOrg = vpreciov;
        this.vprecorg = vpreciov.toFixed(2);
        this.modalService.open(xlargeDataModal, { size: 'lg', centered: true });
        this.formd.tipo.setValue('Valor');
      }
    }
  }
  /**chance porcentaje descuento en modal */
  chPctje(){
    let vdscp = parseFloat(this.formd.porctdesc.value);

    let newpvta =0;
    if(vdscp > this.margenDs){
      this.maxDesc=true;
      this.dvpreciof=false;
    }else{
      this.maxDesc=false; this.dvpreciof=true;
      let valDesc = (this.precvtaOrg * vdscp) / 100; 
      this.vnprec = this.precvtaOrg - valDesc;
      newpvta = parseFloat(this.vnprec);
    }
    this.formd.preciof.setValue(newpvta.toFixed(2));
  }
  /**Change precio de venta en modal */
  chPrecVta(){
    let precVta = parseFloat(this.formd.preciovta.value)
    if(precVta >= 0){
      this.MdPreciof=true;
      this.formd.preciof.setValue(precVta.toFixed(2))
    }else{
      this.MdPreciof=false;
      this.formd.preciof.setValue(this.vprecorg)
    }
  }
  /** Change tipo de descuento */
  chDescuento(){
    let vtipod = this.formd.tipo.value; this.dvpreciof=false; this.emptyDesc=false; 
    this.maxDesc=false; this.userInc=false; this.claveStandar=false; this.errorClave=false;
    this.MdPreciof=true;
    if(vtipod == 'Valor'){
      this.tipoVal=true;
    }else{
      this.tipoVal=false;
      this.formd.porctdesc.setValue(this.margenDs);
      this.formd.usuario.setValue('');
      this.formd.clave.setValue('');
      let valDesc = (this.precvtaOrg * this.margenDs) / 100; 
      this.vnprec = this.precvtaOrg - valDesc;
      let newpvta = parseFloat(this.vnprec);
      this.formd.preciof.setValue(newpvta.toFixed(2));
    }
  }
  /** Validar valor de descuento */
  valPctDesc(){
    let vpct = this.formd.porctdesc.value;
    if(vpct == ''){
      this.emptyDesc=true;
    }else{
      this.emptyDesc=false;
      if(vpct > 100){
        this.maxDesc=true;
      }else{
        this.maxDesc=false;
      }
    }
  }
  /** Consultar si usuario es administrador */
  getPerfUsr(idus){
    this._userService.getUser(idus).subscribe(
      response => {
        if(response.status == 'Success'){
          let pfUser = response.user[0].idperf;
          this.margenDs = response.user[0].fcus_porc_desc;
          this.idPerfil = pfUser;
          if(pfUser == 1){
            //--Cargar todas las cotizaciones de venta para el perfil administrador--
            this.getCotizaCvtas(0);
          }else{
            //--Cargar las cotizaciones de venta para un usuario específico--
            this.getCotizaCvtas(this.idlogusr);
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Listar todas las cotizaciones de ventas */
  getCotizaCvtas(idusr){
    this._cotizaVtaService.getCotizaVentaUsr(idusr, 'C').subscribe(
      response => {
        if(response.status == 'Success'){
          this.cotvtaData = response.ctvta;
          this.tableData = this.cotvtaData;
          for (let i = 0; i <= this.tableData.length; i++) {
            this.hideme.push(true);
          }
          this.service.editCotizaCvta$ = this.cotvtaData;
          this.tables$ = this.service.tables$;
          this.total$ = this.service.total$;
        }
      },
      error => {
        console.log(error);
      });
  }

  /** Listar todos los productos activos para select */
  getProductos(){
    this._productoService.getProductoslv().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectPr = response.product;
        }
      },
      error => {
        console.log(error);
      });
  } 
  /** Listar todos los clientes activos para select */
  getClientes(){
    this._clienteService.getClientesl().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectCl = response.customer;
        }
      },
      error => {
        console.log(error);
      });
  }
  /**Cargar imagen de producto*/
  imgProducto(idpro){
    this.urlimage = this.urlgl+"prod_showima/"+idpro;
    console.log('url imagen' + this.urlimage) 
  }
  /** Listar todos los productos excluidos de rebaja/descuento */
  getProductosExDs(){
    this._productoService.getProdExDs().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectProExc = response.product;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** change select estado */
  chEstado(){
   this.dvbutton=true;
  } 
  /** change select clientes */
  chCli(){
    let idcli = this.cotizaVtaFrGr.controls.fccl_id.value;
    if(idcli > 0){
      this.vcliente=false;
      if(this.postform == 'Edit'){
        if(this.arrProducts.length > 0){
          this.dvbutton=true;
        }else{
          this.dvbutton=false;
        }
      }
    }
  }
  /** Abrir modal para ver modificar cantidad de producto en el detalle de venta */
  edProduct(largeDataModal: any, data, idx) {
    this.modalService.open(largeDataModal, { size: 'lg', centered: true });
    this.indexp = idx;
    this.formed.cantidad.setValue(data.cantidad);
    this.formed.idPro.setValue(data.id);
    this.formed.idAlmc.setValue(data.idalm);
  }
  /** change select productos */
  chProd(){
    let idprod = this.cotizaVtaFrGr.controls.fcpr_id.value; this.empInvt=false;
    if(idprod > 0){
      this.vproduct=false; this.prodex=false;

      let excprod = this.selectProExc.find(({ id }) => id === idprod);

      if(excprod){
        this.exProduct=false;
      }else{
        this.exProduct=true;
      }
       //--Establecer precio de costo y venta
       let dataProd = this.selectPr.find(({ id }) => id === idprod);
       let vicon =  dataProd.icon;
       if(vicon != 'product.jpg'){
          this.imgProducto(idprod);
          this.showProd=true;
       }else{
        this.showProd=false;
       }

       this.cotizaVtaFrGr.controls.precio.setValue(dataProd.preciov);
       let apDesc = parseFloat(dataProd.dlinea);
       let precv = parseFloat(dataProd.preciov);
       //--Cargar almacenes asignados al producto seleccionado
       this.getAlmacenes(idprod);
       //--Consultar si producto seleccionado tiene algun descuento vigente
      if(apDesc > 0){
        this.dvrebaja=true;
        //let cantpr = parseFloat(this.cotizaVtaFrGr.controls.cantidad.value);
        this.cotizaVtaFrGr.controls.rebaja.setValue(apDesc.toFixed(2));
        let precf = precv - apDesc;
        this.cotizaVtaFrGr.controls.preciof.setValue(precf.toFixed(2));
        /*let vdesc=parseFloat(this.cotizaVtaFrGr.controls.fccv_descuento.value);
        let totreb = parseFloat(this.cotizaVtaFrGr.controls.rebaja.value) * cantpr;
        let nwdesc = vdesc + totreb;
        this.cotizaVtaFrGr.controls.fccv_descuento.setValue(nwdesc.toFixed(2))*/
      }else{
        this.dvrebaja=false;
        this.cotizaVtaFrGr.controls.rebaja.setValue(0);
        this.cotizaVtaFrGr.controls.preciof.setValue(0);
      }
    }else{
      this.exProduct=false; this.showProd=false; this.dvrebaja=false;
      this.formp.precio.setValue('');
      this.formp.rebaja.setValue('');
      this.formp.preciof.setValue('');
    }
  }
  /** Consultar almacenes de un producto específico */
  getAlmacenes(idpro){
    var selecAlm =[];
    this._almacenService.getAlmacenProd(idpro, this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            selecAlm = response.almacen;
            var idalmp=0;
            selecAlm.map((alm)=>{
              let alpr = alm.almp;
              if(alpr=='Si'){
                idalmp = alm.id;
                this.cotizaVtaFrGr.controls.fcal_id.setValue(idalmp)
                return;
              }
            });
            //--si hay existencia en almacen principal, se consulta el stock del producto en el almacen principal
            if(idalmp > 0){
              this.getStockProd(idpro, idalmp, selecAlm);
            }else{
              //--No existe en el array un almacen principal para el producto, se asigna cualquiera.
              let idx = 0, idacn=0;
              //--Obtener el primer id de almacen del array
              selecAlm.map((alm) =>{
                if(idx == 0){
                  idacn = alm.id;
                  this.stockProd = alm.stock;
                  return;
                }
                idx+=0;
              });
              this.cotizaVtaFrGr.controls.fcal_id.setValue(idacn)
              this.getStockProd(idpro, idacn, selecAlm);
            }
          }else{
            this.empInvt=true; this.valmacen=false;
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Consultar Stock de producto en espera por almacén */
  getStockProd(idpro, idalm, arrAlm){
    let arrProductFact=[];
    this.stockProd = 0;
    this._productoService.getProductoStk(idpro, idalm, 'Nventa').subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == "Ok"){
            //--Producto ya tiene ventas registradas en el dia actual--//
            arrProductFact=response.product;
            //--Verificar si almacen en parametro existe en arrProductFact
            let findAl = arrProductFact.find(({ almacen }) => almacen === idalm);
            if(findAl){
              //--Recorrer almacenes que tienen producto pendiente de entrega
              arrProductFact.map((datap)=>{
                let ibod = datap.almacen;
                let stfact = parseFloat(datap.stockp);
                let idxp=0;
                arrAlm.map((rwp)=>{
                  let idrw = rwp.id;
                  let stact = parseFloat(rwp.stock);
                  let nomAlm = rwp.nombre;
                
                  if(idrw == ibod){
                    let invds = stact - stfact;
                    if(idalm == idrw){
                      this.stockProd = invds;
                    }
                    arrAlm[idxp].stock=invds;
                    arrAlm[idxp].almacen=nomAlm+' -> '+ invds;
                  }
                  idxp+=1;
                });
              }); 
            }else{
              let stockAm = arrAlm.find(({ id }) => id === idalm);
              this.stockProd = stockAm.stock;
            }
          }else{
            let stockAm = arrAlm.find(({ id }) => id === idalm);
            this.stockProd = stockAm.stock;
          }
          this.selectAlm = arrAlm;
          /*console.log('final: ' + JSON.stringify(arrAlm))
          console.log('stockprod: ' + this.stockProd)*/
        }
      },error => {
          console.log(error);
      });
  } 
  /** Cambio en almacén form principal */
  chAlmacen(){
    let idalmc = this.cotizaVtaFrGr.controls.fcal_id.value;
    if(idalmc <=0 || !idalmc){
      this.valmacen=true;
    }else{
      this.valmacen=false;
    }
  }
  /** change select cantidad */
  chCant(){
    this.vcantv = false; this.vcantm = false;
    let vcant = parseFloat(this.cotizaVtaFrGr.controls.cantidad.value);
    if(vcant){
      this.vcantv = false;
      if(vcant > 0){
        this.vcantm = false;
      }else{
        this.vcantm=true;  
      }
    }else{
      this.vcantv=true;
    }
  }
  
  //--Agregar producto a la tabla detalle--//
  addProduct(){
    this.empInvt=false;
    let idcli = this.cotizaVtaFrGr.controls.fccl_id.value;
    let idprod = this.cotizaVtaFrGr.controls.fcpr_id.value;
    let idalmc = parseInt(this.cotizaVtaFrGr.controls.fcal_id.value);
    let cantpr = parseFloat(this.cotizaVtaFrGr.controls.cantidad.value);

    if(idalmc <=0 || idalmc == null || !idalmc){
      this.cotizaVtaFrGr.controls.fcal_id.setValue(1);
      idalmc = 1;
    }
    //------------------total global-------------------//
    let ttot = parseFloat(this.cotizaVtaFrGr.controls.fccv_total.value)
    //-------------------------------------------//
    if(idcli <= 0){
      this.vcliente=true;
      return;
    }else if(idprod <= 0){
      this.vproduct=true;
      return;
    }else if(cantpr == 0 || !cantpr || cantpr === null){
      this.vcantv=true;
      this.vcantm=false;
      return;
    }else if(cantpr < 0){
      this.vcantv=false;
      this.vcantm=true;
      return;
    }else{
      let prec = 0;
      if(this.dvrebaja){
        prec = parseFloat(this.cotizaVtaFrGr.controls.preciof.value);
      }else{
        prec = parseFloat(this.cotizaVtaFrGr.controls.precio.value);
      }
      this.vproduct=false; this.vcliente=false; this.vcantm=false; this.vcantv=false;
      let findPr = this.arrProducts.find(({ id }) => id === idprod);
      if(findPr){
        this.prodex=true;
        return;
      }else{
        this.prodex=false;
        /** validar si se aplica un descuento de linea */
        let pcdslin = parseFloat(this.formp.pcdescuento.value); //--descuento permitido

        let vdesc = 0;
        
        if(this.dvrebaja){
          this.dslinea = 'Si';
          let vdesc=parseFloat(this.cotizaVtaFrGr.controls.fccv_descuento.value);

          this.totreb = (parseFloat(this.cotizaVtaFrGr.controls.rebaja.value) + this.rebModal) * cantpr;
          let nwdesc = vdesc + this.totreb;
          this.cotizaVtaFrGr.controls.fccv_descuento.setValue(nwdesc.toFixed(2));
        }else{
          if(this.rebModal > 0){
            this.dslinea='Si';
            vdesc=parseFloat(this.formp.fccv_descuento.value);
          
            this.totreb = (parseFloat(this.formp.rebaja.value) + this.rebModal) * cantpr;
            let nwdesc = vdesc + this.totreb;
            this.formp.fccv_descuento.setValue(nwdesc.toFixed(2));
          }
        }

        let vimporte = cantpr * prec;
        let vtotal = ttot + vimporte

        this.vcliente=false; this.vproduct=false; this.vcantv=false; this.vcantm=false; this.prodex=false;
        let infoPro = this.selectPr.find(({ id }) => id === idprod);

        this.arrProducts.push({id: infoPro.id, codigo: infoPro.codigo, nombre: infoPro.producto, cantidad: cantpr, precio: prec, importe:vimporte.toFixed(4), idalm:idalmc, pcdescln: infoPro.pcdescuento, vdescln: this.totreb});

        if(this.postform == 'Edit'){
          this.modetalle=true; this.dvbutton=true;
        }
        /**totales globales */
        this.vtot = vtotal; //--Total de la cotización
        let vsub = vtotal / 1.15;
        let visv = vtotal - vsub;
        
        this.cotizaVtaFrGr.controls.fcal_id.setValue('')
        this.cotizaVtaFrGr.controls.fcpr_id.setValue('')
        this.cotizaVtaFrGr.controls.cantidad.setValue('1')
        this.cotizaVtaFrGr.controls.precio.setValue('0')
        this.cotizaVtaFrGr.controls.fccv_subtotal.setValue(vsub.toFixed(4))
        this.cotizaVtaFrGr.controls.fccv_isv.setValue(visv.toFixed(4))
        this.cotizaVtaFrGr.controls.fccv_total.setValue(vtotal.toFixed(4))
        this.dvbutton=true; this.dvrebaja=false; this.exProduct=false;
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
          if(this.postform == 'Edit'){
            this.modetalle=true; 
          }
          this.vtot -= impt;
          let vsubt = this.vtot / 1.15;
          this.vsub = vsubt;

          let visvt = this.vtot - this.vsub;
          this.visv = visvt;
          
          this.cotizaVtaFrGr.controls.fccv_subtotal.setValue(this.vsub.toFixed(4))
          this.cotizaVtaFrGr.controls.fccv_isv.setValue(this.visv.toFixed(4))
          this.cotizaVtaFrGr.controls.fccv_total.setValue(this.vtot.toFixed(4))

          this.arrProducts.splice(idx, 1);
          if(this.arrProducts.length <= 0){
            this.dvbutton=false;
          }else{
            this.dvbutton=true;
            let sumDesc=0;
            this.arrProducts.map((prod)=>{
              let vdspro = parseFloat(prod.vdescln);
              if(vdspro > 0){
                sumDesc += vdspro;
              }
            });
            this.cotizaVtaFrGr.controls.fccv_descuento.setValue(sumDesc.toFixed(4));
          }
        } 
      });
  }
  /** Registrar/Actualizar cotizaciones de venta **/
  SubmitCotizaVta(){
    let idcli = this.cotizaVtaFrGr.controls.fccl_id.value
    this.cotizaVtaFrGr.controls.fcus_id.setValue(this.idlogusr)
    this.cotizaVtaFrGr.controls.detCotiza.setValue(this.arrProducts)
    this.fsubtotal = parseFloat(this.cotizaVtaFrGr.controls.fccv_subtotal.value);
    this.fisv = parseFloat(this.cotizaVtaFrGr.controls.fccv_isv.value);
    this.ftotal = parseFloat(this.cotizaVtaFrGr.controls.fccv_total.value);
    this.fdescto = parseFloat(this.cotizaVtaFrGr.controls.fccv_descuento.value);

    if(!idcli || idcli == ''){
      this.vcliente=true;
      return;
    }else{
      this.valmacen=false; this.vcliente=false;
      let datcli = this.selectCl.find(({ id }) => id === idcli);
      
      this.vfcliente = datcli.nombre;
      //--Text alert
      let vtitle='', btnconf='';
      if(this.postform == 'New'){
        vtitle = 'Se procederá al registro de la cotización'
        btnconf = 'Si, Registrar cotización!' 
      }else{
        vtitle = 'Se procederá a la actualización de la cotización'
        btnconf = 'Si, Actualizar cotización!' 
      }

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
            //--Enviar post con la información ingresada de la cotización de venta
            //console.log('data: ' + JSON.stringify(this.cotizaVtaFrGr.value))
            if(this.postform == 'New'){
            //--Registrar producto
              this._cotizaVtaService.register(this.token, this.cotizaVtaFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    let idctvta = response.idctvta;
                    
                    swalWithBootstrapButtons.fire(
                      'Guardado!',
                      'La cotización de venta se creó correctamente.!',
                      'success'
                    );
                    if(idctvta){
                      this.genPdf(idctvta, 2);
                    }
                    if(this.idPerfil == 1){
                      //--Cargar todas las cotizaciones de venta para el perfil administrador--
                      this.getCotizaCvtas(0);
                    }else{
                      //--Cargar las cotizaciones de venta para un usuario específico--
                      this.getCotizaCvtas(this.idlogusr);
                    }
                    this.ngOnInit();
                  }
                },
                error => {
                  console.log(error);
                  this.ngOnInit();
              });
            }else{
              if(this.modetalle){
                this.cotizaVtaFrGr.controls.modetalle.setValue('1')
              }
              //--Actualizar cotización de venta
              this._cotizaVtaService.update(this.token, this.cotizaVtaFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Actualizado!',
                      'La cotización de venta se actualizó correctamente.!',
                      'success'
                    );
                    this.genPdf(this.cotizaVtaFrGr.controls.fccv_id, 2);

                    if(this.idPerfil == 1){
                      //--Cargar todas las cotizaciones de venta para el perfil administrador--
                      this.getCotizaCvtas(0);
                    }else{
                      //--Cargar las cotizaciones de venta para un usuario específico--
                      this.getCotizaCvtas(this.idlogusr);
                    }
                    this.ngOnInit();
                  }
                },
                error => {
                  console.log(error);
                  this.ngOnInit();
              });
            }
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

  /** Actualizar información de la cotización de venta */
  editCotizaCvta(cvta){
    this.postform='Edit';  this.dvEdCtv=true;
    this.txsubmit = 'Actualizar cotización';
    
    this.cotizaVtaFrGr.controls.fccv_id.setValue(cvta.fccv_id)
    this.cotizaVtaFrGr.controls.fccv_subtotal.setValue(cvta.fccv_subtotal)
    this.cotizaVtaFrGr.controls.fccv_isv.setValue(cvta.fccv_isv)
    this.cotizaVtaFrGr.controls.fccv_total.setValue(cvta.fccv_total)
    this.cotizaVtaFrGr.controls.fccv_estado.setValue(cvta.fccv_estado)
    this.cotizaVtaFrGr.controls.fccv_descuento.setValue(cvta.fccv_descuento)
    this.cotizaVtaFrGr.controls.fccl_id.setValue(cvta.fccl_id)
    this.vtot = cvta.fccv_total;
    this.detCotiza(cvta.fccv_id, 1)
  }
  /** Mostrar detalle de productos en cotización específica */
  detCotizaVta(vcotz){
    let cfecha = this.formatoFecha(2, vcotz.fccv_fecha)
    this.vcotiza = vcotz.cliente + ' - ' + cfecha;
    let vdscto = parseFloat(vcotz.fccv_descuento);
    if(vdscto > 0 ){
      this.dvdescto=true;
      this.DetcotizaVtaFrGr.controls.tbdesc.setValue(vcotz.vdscto)
    }else{
      this.dvdescto=false;
      this.DetcotizaVtaFrGr.controls.tbdesc.setValue(0)
    }
    
    this.DetcotizaVtaFrGr.controls.tbsubtotal.setValue(vcotz.vsub)
    this.DetcotizaVtaFrGr.controls.tbisv.setValue(vcotz.visv)
    this.DetcotizaVtaFrGr.controls.tbtotal.setValue(vcotz.vtot)
    this.detCotiza(vcotz.fccv_id, 2)
  }
  //--Consultar detalle de cotización de venta específica--//
  detCotiza(idct, tp){
    this._cotizaVtaService.getCotizaVentad(idct).subscribe(
      response => {
        if(response.status == 'Success'){
          if(tp == 1){
            this.arrProducts = response.ctvta;
          }else{
            //--Detalle en modal
            this.arrCotProds = response.ctvta;
          }
        }
      },
      error => {
        console.log(error);
      });
  }

  //--Cancelar cotización de venta específica--
  cancelCtv(idct){
    let vtitle = 'Se procederá a cancelar la cotización de venta';
    let btnconf = 'Si, Cancelar cotización!';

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
        this._cotizaVtaService.cancelCtv(idct, this.idlogusr).subscribe(
          response => {
            if(response.status == 'Success'){
              swalWithBootstrapButtons.fire(
                '¡Cancelada!',
                'La cotización de venta se canceló correctamente.!',
                'success'
              );
              //--Cargar las cotizaciones de venta para un usuario específico--
              this.getPerfUsr(this.idlogusr);
            }
          },
          error => {
            console.log(error);
          });
      } else if (
        result.dismiss === Swal.DismissReason.cancel
      ) {
        swalWithBootstrapButtons.fire(
          'Anulado',
          'No se canceló la cotización de venta.!',
          'error'
        );
      }
    });
  }

  //--Registrar cotización de venta específica--
  registrarCtv(idct){
    let vtitle = 'Se procederá a registrar la cotización de venta';
    let btnconf = 'Si, Registrar cotización!';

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
        this._cotizaVtaService.registrarCtv(idct, this.idlogusr).subscribe(
          response => {
            if(response.status == 'Success'){
              swalWithBootstrapButtons.fire(
                '¡Registrada!',
                'La cotización de venta se registró correctamente.!',
                'success'
              );
              //--Cargar las cotizaciones de venta para un usuario específico--
              this.getPerfUsr(this.idlogusr);
            }
          },
          error => {
            console.log(error);
          });
      } else if (
        result.dismiss === Swal.DismissReason.cancel
      ) {
        swalWithBootstrapButtons.fire(
          'Anulado',
          'No se registró la cotización de venta.!',
          'error'
        );
      }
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

  /** Generar PDF de cotización de venta */
  genPdf(datact, tp){
    let vcliente='', vfecha='', codctv=0, sub, isv, tot, desct, nemp='';
    if(tp == 1){
      /**Cotización ya guardada y solo se manda a llamar */
      codctv = datact.fccv_id;
      vcliente = datact.cliente; 
      nemp=datact.nempleado;
      vfecha = this.formatoFecha(2, datact.fccv_fecha);
      desct = datact.vdscto;
      sub = datact.vsub;
      isv = datact.visv;
      tot = datact.vtot;
    }else{
      //**Se registra cotización y se genera pdf */
      codctv = datact;
      vcliente = this.vfcliente;
      vfecha = this.formatoFecha(1, ''); 
      nemp = this.nempleado;
      desct = 'L. ' + this.fdescto.toFixed(2).replace(/(\d)(?=(\d\d\d)+(?!\d))/g, "$1,");
      sub = 'L. ' + this.fsubtotal.toFixed(2).replace(/(\d)(?=(\d\d\d)+(?!\d))/g, "$1,");
      isv = 'L. ' + this.fisv.toFixed(2).replace(/(\d)(?=(\d\d\d)+(?!\d))/g, "$1,");
      tot = 'L. ' + this.ftotal.toFixed(2).replace(/(\d)(?=(\d\d\d)+(?!\d))/g, "$1,");
    }
    this._cotizaVtaService.getCotizaVentad(codctv).subscribe(
      response => {
        if(response.status == 'Success'){ 
          this.arrPdf = this.dataCotizacion(response.ctvta)
          this.generaPdf(vcliente, vfecha, sub, isv, tot, nemp, desct);
        }
      },
      error => {
        console.log(error);
      });
  }
  dataCotizacion(data: DataCotiza[]):TableRow[]{

    return data.map(row=> [row.codigo, row.nombre, row.cantidad, 'L. '+row.precio, 'L. '+row.importe])
  }
  generaPdf(cliente, vfecha, sub, isv, tot, nemp, desct){
    var docDefinition = {
      content: [
        {
          columns: [
            {
              margin: [60, 15, 0, 0],
              width: 95,
		          height: 90,
              image:'data:image/png;base64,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'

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
                text: '\nCOTIZACION DE VENTA DE PRODUCTOS',
                style: 'subheader'
              },
              {
                alignment: 'center',
                fontSize: 10,
                width: '*',
                text: '\n >> Fecha: '+vfecha+' <<'
              },
              {
                alignment: 'center',
                width: '*',
                fontSize: 11,
                text: '\n Cliente: '+cliente
              }
            ]
          ]
        },
        {
          margin: [5, 20, 0, 0],
          alignment: 'center',
          fontSize: 8,
          table: {
            widths: [62, 255, 40, 50, 50],
            body: [
              [{text: 'Código',fillColor: '#dddddd', bold: true}, {text: 'Producto',fillColor: '#dddddd', bold: true}, {text: 'Cantidad',fillColor: '#dddddd', bold: true}, {text: 'Precio',fillColor: '#dddddd', bold: true}, {text: 'Importe',fillColor: '#dddddd', bold: true}],
              ...this.arrPdf
            ]
          }
        },
        {
          columns:[
            {
              Width: 100,
              fontSize: 10,
              text: '\n\n¡Cotización valida por diez días.!',
            },
            {
              Width: 200,
              fontSize: 10,
              margin: [0, 0, 0, 0],
              alignment: 'center',
              text: '\n\n Creada por: \n' + nemp,
            },
            [
              {text: '\nDescuento: ' + desct, fontSize: 10, font: 'Roboto', bold: true, alignment: 'right', margin: [0, 0, 10, 0]},
              {text: 'Subtotal: ' + sub, fontSize: 10, font: 'Roboto', bold: true, alignment: 'right', margin: [0, 0, 10, 0]},
              {text: 'ISV: ' + isv, fontSize: 10, font: 'Roboto', bold: true, alignment: 'right', margin: [0, 0, 10, 0]},
              {text: 'Total: ' + tot, fontSize: 10, font: 'Roboto', bold: true, alignment: 'right', margin: [0, 0, 10, 0]}
            ]
          ]
        },
        {
          alignment: 'left',
          fontSize: 10,
          margin: [0, 5, 0, 0],
          text: '\n\n_________________________',
        },
        {
          alignment: 'left',
          fontSize: 10,
          margin: [20, 0, 0, 0],
          text: '       Autorizada por',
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
          fontSize: 8
        },
        total: {
          alignment: 'center',
          fontSize: 10,
          bold: true
        }
      }
    }
    pdfMake.createPdf(docDefinition).open();      
  }
  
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
  //--Registrar nuevo cliente--//
  regCliente(){
    this.submit = true;

    if (this.clienteFrGr.invalid) {
      return;
    } else{
      this.clienteFrGr.controls.fcus_id.setValue(this.idlogusr);
      this.dvident=false; this.dvrtn=false; this.dvclicomp=false;
      //--Text alert
      let vtitle='', btnconf='';
      vtitle = 'Se procederá al registro del cliente'
      btnconf = 'Si, Registrar cliente!'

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
            this.nombrec = this.form.fccl_primer_nombre.value;
            if(this.form.fccl_segundo_nombre.value){
              this.nombrec += ' ' + this.form.fccl_segundo_nombre.value;
            }
            this.nombrec += ' ' + this.form.fccl_primer_apellido.value;
            if(this.form.fccl_segundo_apellido.value){
              this.nombrec += ' ' + this.form.fccl_segundo_apellido.value;
            }
            this.clienteFrGr.controls.fcus_id.setValue(this.idlogusr)
            this.clienteFrGr.controls.fccl_nombre_completo.setValue(this.nombrec)

            //--Enviar post con la información ingresada del cliente
            this._clienteService.register(this.token, this.clienteFrGr.value).subscribe(
              response => {
                if(response.status == 'Success'){
                  if(response.type == 'Ok'){
                    swalWithBootstrapButtons.fire(
                      'Guardado!',
                      'El cliente se creó correctamente.!',
                      'success'
                    );
                    this.getClientes();
                    this.resetFrmcli();
                    this.modalService.dismissAll();
                  }else if(response.type == 'ExId'){
                    this.dvident=true;
                  }else if(response.type == 'ExRtn'){
                    this.dvrtn=true;
                  }else if(response.type == 'ExCl'){
                    this.dvclicomp=true;
                  }
                }
              },
              error => {
                console.log(error);
                this.resetFrmcli();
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

  /** Formatear moneda */
  currencyFormatter({ currency, value}) {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      minimumFractionDigits: 2,
      currencyDisplay: "symbol",
      currency
    }) 
    return formatter.format(value)
  }
  /** Establecer precio de venta de modal, como esta en el formulario original */
  resetFrmpv(){
    this.formd.preciovta.setValue(0);
    this.formd.usuario.setValue('');
    this.formd.clave.setValue('');
    this.formd.preciof.setValue(0);
    this.modalService.dismissAll();
  }
  /** Validar cambio de precio de venta en modal */
  updatePventa(){
    this.submitp = true;
    this.userInc=false; this.claveStandar=false; this.errorClave=false;
   
    if (this.mdVtaFrGr.invalid) {
      return;
    }else if(!this.tipoVal && this.formd.porctdesc.value === 0 || this.formd.porctdesc.value == ''){
      this.emptyDesc=true;
    }else{
      this.submitp = false; this.emptyDesc=false;
      if(this.tipoVal){
        //-Valor
        this._userService.adminUser(this.mdVtaFrGr.value).subscribe(
          response => {
            if(response.status == 'Success'){
              if(response.type == 'Ok'){
                let newpvta = 0;
                newpvta = parseFloat(this.formd.preciovta.value);
                
                this.rebModal = parseFloat(this.vprecorg) - newpvta;

                if(!this.dvrebaja){
                  this.formp.precio.setValue(newpvta.toFixed(2))
                }else{
                  this.formp.preciof.setValue(newpvta.toFixed(2))
                }
                this.modalService.dismissAll();
                //this.exProduct=false;
              }else if(response.type == 'Empty'){
                this.userInc=true; this.claveStandar=false; this.errorClave=false;
              }else if(response.type == 'Npassword'){
                this.userInc=false; this.claveStandar=false; this.errorClave=true;
              }else if(response.type == 'nRol'){
                this.userInc=false; this.claveStandar=true; this.errorClave=false;
              }
            }
          },
          error => {
            console.log(error);
            this.ngOnInit();
        });
      }else{
        //--Validar porcentaje ingresado
        this._userService.getUser(this.idlogusr).subscribe(
          response => {
            if(response.status == 'Success'){
              this.margenDs = parseFloat(response.user[0].fcus_porc_desc);
              let vpct = parseFloat(this.formd.porctdesc.value);
              if(vpct > this.margenDs){
                //**margen de descuento mayor al permitido */
                this.maxDesc=true; 
              }else{
                /**Descuento correcto */
                this.maxDesc=false;
                //--Porcentaje, calcular nuevo precio de venta
                let valDesc = (this.precvtaOrg * parseFloat(this.formd.porctdesc.value)) / 100; 
                this.vnprec = this.precvtaOrg - valDesc;
                let newpvta = parseFloat(this.vnprec);
                this.rebModal = parseFloat(this.vprecorg) - newpvta;
                if(!this.dvrebaja){
                  this.formp.precio.setValue(newpvta.toFixed(2))
                }else{
                  this.formp.preciof.setValue(newpvta.toFixed(2))
                }
                this.modalService.dismissAll();
                //this.exProduct=false;
              }
            }
          },
          error => {
            console.log(error);
          });
        
      }
    }
  }
    /** Establecer precio de venta de modal, como esta en el formulario original */
    rsFrmct(){
      this.formed.cantidad.setValue(0);
      this.formed.idPro.setValue(0);
      this.formed.idAlmc.setValue(0);
      this.modalService.dismissAll();
    }
  /**Actualizar cantidad en detalle de producto */
  updateCantVta(){
    this.submitp = true;
    if (this.edCantFrGr.invalid) {
      return;
    }else{
      this.submitp = false;
      //**Validar si cantidad ingresada no supera stock */
      //let idpro = this.formed.idPro.value;
      //let idalm = this.formed.idAlmc.value;
      let newct = this.formed.cantidad.value;

      this.arrProducts[this.indexp].cantidad = newct;
      let vprec = parseFloat(this.arrProducts[this.indexp].precio);
      let nwimp = newct * vprec;
      this.arrProducts[this.indexp].importe = nwimp.toFixed(2);
      this.modalService.dismissAll();
      let vtot=0;
      this.arrProducts.map((pro)=>{
        let vimp = parseFloat(pro.importe);
        vtot+=vimp;
      });
      let nwsub = vtot / 1.15;
      let nwisv = vtot - nwsub;
      this.formp.fccv_subtotal.setValue(nwsub.toFixed(2));
      this.formp.fccv_isv.setValue(nwisv.toFixed(2));
      this.formp.fccv_total.setValue(vtot.toFixed(2));

      /*if(idalm > 0){
        this._cotizaVtaService.getStockReal(idpro, idalm).subscribe(
          response => {
            if(response.status == 'Success'){
              if(response.type == 'Ok'){
                let stockr = parseFloat(response.stock);
                if(newct <= stockr){
                  this.dvmdstock=false;
                  this.arrProducts[this.indexp].cantidad = newct;
                  let vprec = parseFloat(this.arrProducts[this.indexp].precio);
                  let nwimp = newct * vprec;
                  this.arrProducts[this.indexp].importe = nwimp.toFixed(2);
                  this.modalService.dismissAll();
                  let vtot=0;
                  this.arrProducts.map((pro)=>{
                    let vimp = parseFloat(pro.importe);
                    vtot+=vimp;
                  });
                  let nwsub = vtot / 1.15;
                  let nwisv = vtot - nwsub;
                  this.formp.fccv_subtotal.setValue(nwsub.toFixed(2));
                  this.formp.fccv_isv.setValue(nwisv.toFixed(2));
                  this.formp.fccv_total.setValue(vtot.toFixed(2));
                }else{
                  this.dvmdstock=true;
                }
              }
            }
          },
          error => {
            console.log(error);
          });
      }else{
        this.arrProducts[this.indexp].cantidad = newct;
        let vprec = parseFloat(this.arrProducts[this.indexp].precio);
        let nwimp = newct * vprec;
        this.arrProducts[this.indexp].importe = nwimp.toFixed(2);
        this.modalService.dismissAll();
        let vtot=0;
        this.arrProducts.map((pro)=>{
          let vimp = parseFloat(pro.importe);
          vtot+=vimp;
        });
        let nwsub = vtot / 1.15;
        let nwisv = vtot - nwsub;
        this.formp.fccv_subtotal.setValue(nwsub.toFixed(2));
        this.formp.fccv_isv.setValue(nwisv.toFixed(2));
        this.formp.fccv_total.setValue(vtot.toFixed(2));
      }*/
    }
  }
}