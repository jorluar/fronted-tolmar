import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { ProductoService } from '../../core/services/pos-services/producto.service';
import { AlmacenService } from 'src/app/core/services/pos-services/almacen.service';
import { VentaService } from '../../core/services/pos-services/venta.service';
import { CompanyService } from 'src/app/core/services/pos-services/company.service';
import { AdvancedService } from './advanced.service';
import { AdvancedServicecv } from './advancedcv.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { CotizaVenta } from '../../core/models/pos.models/cotiza-venta';
import { Venta } from '../../core/models/pos.models/venta';
import { ClienteService } from 'src/app/core/services/pos-services/cliente.service';
import { CotizaVentaService } from '../../core/services/pos-services/cotiza-venta.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { global } from 'src/app/core/services/pos-services/api.global';
import { find } from 'rxjs/operators';
import * as pdfMake from "pdfmake/build/pdfmake";
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
(<any>pdfMake).vfs = pdfFonts.pdfMake.vfs;

interface DataVenta {
  codigo: string;
  nombre: string;
  cantidad: number;
  precio: number,
  importe: number 
}
type TableRow = [string, string, number, number, number]

@Component({
  selector: 'app-registro-venta',
  templateUrl: './registro-venta.component.html',
  styleUrls: ['./registro-venta.component.scss'],
  providers: [UserService, ProductoService, VentaService, ClienteService, CotizaVentaService, CompanyService, AlmacenService, AdvancedService,AdvancedServicecv,  DecimalPipe]
})
export class RegistroVentaComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  @ViewChildren(AdvancedSortableDirective) headerscv: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  VtaFrGr: FormGroup;
  DetVtaFrGr: FormGroup;
  edCantFrGr: FormGroup;
  clienteFrGr: FormGroup;
  DetcotizaVtaFrGr: FormGroup;
  edIdeFrGr: FormGroup;
  mdVtaFrGr: FormGroup;
  public userLocStr;
  public token;
  public urlimage: string;
  public urlgl: string; precmenor:boolean; preccf:number; noBorrar:boolean; idProBorrar:number; totunisl:number;
  idlogusr: number; postform:string='New'; txsubmit:string; vsub:number; visv:number; vtot:any; vfactura:string; vimporte:number; costoProdto:number;
  dslinea:string; dsproducto:string; textim:string; dvmdstock:boolean; dvCantdet:boolean; margenDs:number; dvpreciof:boolean; precvorig:number;
  tipoVal:boolean=true; emptyDesc:boolean; maxDesc:boolean; precvtaOrg:number; vnprec:any; reqClave:boolean; vprecorg:any; aplicarebj:boolean;
  rebModal:number; MdPreciof:boolean; vmayorista:string; cventa:boolean; idsucursal:number; productMulti:boolean; precempty:boolean; precmcosto:boolean;
  // bread crumb items
  breadCrumbItems: Array<{}>; btnrebaja:boolean; btnedprec:boolean; totunig:number;
  // Form submition
  submit: boolean; submitc: boolean; submitp: boolean; vproduct:boolean; vcantv:boolean; vcantm:boolean; vcliente:boolean; emptytb:boolean; dvbutton:boolean; dvbuttonct:boolean; dvclicomp:boolean;
  prodex:boolean; modetalle:boolean; totalf:number; dvEdCtv:boolean; dvident:boolean; dvrtn:boolean; nombrec:string; valmacen:boolean; txprecio:string;
  dvDescpr:boolean; vfcliente:string; fsubtotal:any; fisv:number; ftotal:number; idPerfil:number; cotzVenta:boolean; vcotiza:string; vcredito:string;
  vcreditodisp:number; credEX:boolean; selcli:boolean; newCred:number; vstsreg:boolean; stockProd:number; stockn:boolean; showProd:boolean; totUnGlob:boolean;
  stockv:boolean; vdslinea:boolean; vpcdesclinea:number; dvstockProd:boolean; stockProducto:string; stockProdg:number; dsCliente:boolean=true; baseCanje:number;
  tbstockds:number; cantCotiza:number; claveStandar:boolean; errorClave:boolean; userInc:boolean; exProduct:boolean; exProductc:boolean; dvrebaja:boolean; indexp:number;
  vfechaent:boolean; opcFlete:boolean; vfecha:string; totreb:number; dvTipov:boolean; empInvt:boolean; btnClient:boolean; submitid:boolean; minIde:boolean;
  // Table data venta
  vtaData: Venta[];
  tableData: Venta[];
  hideme: boolean[] = [];
  tables$: Observable<Venta[]>;
  total$: Observable<number>;

  // Table data cotizacion
  ctvtaData: CotizaVenta[];
  cttableData: CotizaVenta[];
  cthideme: boolean[] = [];
  cttables$: Observable<CotizaVenta[]>;
  cttotal$: Observable<number>;

  userPerm=[]; selectPr=[]; selectPro=[]; selectCl=[]; arrProducts=[]; arrProductsc=[]; arrProdmd=[]; arrPdf = []; selectAlm=[]; selectAlmc=[];
  arrCotProds=[]; selecAlm=[]; stockFisico=[]; selectProExc=[]; arrDetPrecProducts=[]; arrDetPrecProductst=[];

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _productoService: ProductoService,
    private _ventaService: VentaService,
    private _clienteService: ClienteService,
    private _almacenService: AlmacenService,
    private _cotizaVtaService: CotizaVentaService,
    private _companyService: CompanyService,
    private _router: Router,
    public service: AdvancedService,
    public servicecv: AdvancedServicecv,
    private modalService: NgbModal
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.idsucursal = this.userLocStr.usr[0].sucursal;
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      this.urlgl = global.url; 
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 29);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getPerfUsr(this.idlogusr);
        this.getProductosExDs();
        this.getCompany();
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
    this.getProductos();
    this.getClientes();
    this.postform='New'; this.txsubmit='Registrar Venta'; this.textim='';
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'factura de venta', active: true }];
    let fechoy=new Date()
    this.vfecha = this.formatoFecha(1, fechoy);

    this.VtaFrGr = this.formBuilder.group({
      fcvta_id: [1],
      fcvta_descuento:[0],
      fcvta_subtotal: [0],
      fcvta_isv: [0],
      fcvta_total: [0],
      new_credito: [0],
      fcvta_estado: [1],
      fcvta_tipo: ['Contado'],
      fccl_id: [1],
      fcal_id: [''],
      fcus_id: [''],
      fcpr_id: [''],
      fcvta_flete: [0],
      fcvta_fecha_flete:[this.vfecha],
      fcvta_observacion: [''],
      cantidad: [1],
      precio: [0],
      precioc: [0],
      rebaja: [0],
      preciof: [0],
      descuento: [0],
      pcdescuento: [0],
      detVenta: [],
      modetalle: [0],
      orgcotiza: ['No'],
      entrega: ['Si'],
      vcreditoac:[0],
      fccv_id: [''],
      fcvta_puntos: ['No'],
      tabprecio:[0]
    });
    this.DetVtaFrGr = this.formBuilder.group({
      tbdescuento: ['0'],
      tbsubtotal: ['0'],
      tbisv: ['0'],
      tbtotal: ['0'],
      vflete: ['No'],
      fechafle: ['']
    });
    this.DetcotizaVtaFrGr = this.formBuilder.group({
      tbsubtotal: ['0'],
      tbisv: ['0'],
      tbtotal: ['0']
    });
    this.mdVtaFrGr = this.formBuilder.group({
      preciovta: ['', [Validators.required, Validators.min(0)]],
      clave: ['', [Validators.required]],
      usuario: ['', [Validators.required]],
      tipo: ['Valor'],
      porctdesc:[0],
      preciof:[0],
      precioff:[0]
    });
    this.edCantFrGr = this.formBuilder.group({
      cantidad: ['', [Validators.required, Validators.min(0)]],
      idPro: [0],
      idAlmc: [0],
      entrega: [''],
      tipofrm: ['V'],
      cantorig:[0]
    });

    this.edIdeFrGr = this.formBuilder.group({
      identidad: ['', [Validators.required]],
      fccl_id: [0],
      fcus_id: [0]
    });

    this.resetFrmcli(); this.vmayorista='No'; this.txprecio = "Precio de Venta"; this.productMulti=false; this.arrDetPrecProducts=[]; this.totUnGlob=false; this.precvorig=0; this.costoProdto=0; this.aplicarebj=false;
    this.submit = false; this.submitc = false; this.submitp = false; this.vproduct=false; this.vcantv=false; this.vcantm=false; this.vcliente=false; this.emptytb=false; this.modetalle=false; this.dvclicomp=false; this.vfcliente='';
    this.dvbutton=false; this.dvbuttonct=false; this.prodex=false; this.vsub=0; this.visv=0; this.vtot=0; this.arrProducts=[]; this.arrProductsc=[]; this.arrProdmd=[]; this.selectAlm=[]; this.selectAlmc=[]; this.arrCotProds=[];
    this.vimporte=0; this.totalf=0; this.dvEdCtv=false; this.dvident=false; this.dvrtn=false; this.nombrec=''; this.valmacen=false; this.vstsreg = false; this.stockProd=0; this.exProduct=false; this.exProductc=false; this.preccf=0;
    this.fsubtotal=''; this.fisv=0; this.ftotal=0; this.cotzVenta=false; this.vcotiza=''; this.vcredito='No'; this.vcreditodisp=0; this.credEX=false; this.newCred=0; this.showProd=false; this.minIde=false; this.precmcosto=false;
    this.stockn=false; this.stockv=false; this.vdslinea = false; this.vpcdesclinea=0; this.dslinea='No'; this.dvstockProd=false; this.stockProducto=''; this.dvrebaja=false; this.empInvt=false; this.btnClient=false; this.btnrebaja=true; this.btnedprec=true;
    this.stockProdg = 0; this.dsCliente=true; this.tbstockds=0; this.cantCotiza=0; this.selecAlm=[]; this.claveStandar=false; this.errorClave=false; this.userInc=false; this.rebModal=0; this.MdPreciof=true; this.precempty=false; this.arrDetPrecProductst=[];
    this.dvmdstock=false; this.dvCantdet=false; this.indexp=0; this.dvpreciof=false; this.precvtaOrg=0; this.tipoVal=true; this.reqClave=true; this.maxDesc=false; this.vfechaent=false; this.opcFlete=false; this.cventa=false; this.precmenor=false;
    this.idProBorrar=0; this.noBorrar=false; this.totunig=0; this.totunisl=0;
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
      fccl_direccion_envio: [''],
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
  }
  get form() {
    return this.clienteFrGr.controls;
  }
  get formp() {
    return this.mdVtaFrGr.controls;
  }
  get formed() {
    return this.edCantFrGr.controls;
  }
  get formf() {
    return this.VtaFrGr.controls;
  }
  get formd() {
    return this.mdVtaFrGr.controls;
  }
  get formid() {
    return this.edIdeFrGr.controls;
  }
  chFlete(){
    let vflete = parseInt(this.formf.fcvta_flete.value);
    this.formf.fcvta_fecha_flete.setValue(this.vfecha)
    this.formf.fcvta_observacion.setValue('')

    if(vflete == 1){
      this.opcFlete=true;
      //console.log('si flete')
    }else{
      this.opcFlete=false;
      //console.log('no flete')
    }
    if(this.postform == 'Edit'){
      this.dvbutton=true;
    }
  }
  /** Abrir modal para ver detalle de venta */
  largeModal(largeDataModal: any) {
    this.modalService.open(largeDataModal, { size: 'xl', centered: true });
  }
  /** Abrir modal para ver detalle de cotización */
  largeModalct(largeDataModal: any) {
    this.modalService.open(largeDataModal, { size: 'lg', centered: true });
  }
  /** Abrir modal de clientes */
  clientModal(xlargeDataModal: any) {
    this.modalService.open(xlargeDataModal, { size: 'xl', centered: true });
  }

  /** Abrir modal de clientes */
  IdClientModal(xlargeDataModal: any) {
    this.modalService.open(xlargeDataModal, { size: 's', centered: true });
  }
  /** Abrir modal para ver modificar cantidad de producto en el detalle de venta */
  edProduct(largeDataModal: any, data, idx, tfrm) {
    this.modalService.open(largeDataModal, { size: 'lg', centered: true });
    this.indexp = idx;
    this.formed.cantidad.setValue(data.cantidad);
    this.formed.idPro.setValue(data.id);
    this.formed.idAlmc.setValue(data.idalm);
    this.formed.entrega.setValue(data.entrega);
    this.formed.tipofrm.setValue(tfrm);
    this.formed.cantorig.setValue(data.cantidad);
    //console.log('vrow: ' + this.arrProducts[idx].vdescln)
  }
  /** Abrir modal para modificar precio de venta */
  pventaModal(xlargeDataModal: any) {
    let idp = this.formf.fcpr_id.value; this.rebModal=0;
    if(idp > 0){
      let dataPro = this.selectPr.find(({ id }) => id === idp);
      this.dsproducto = dataPro.nombre;

      let vpreciov = 0;
      if(this.dvrebaja){
        vpreciov = parseFloat(this.formf.preciof.value);
      }else{
        vpreciov = parseFloat(this.formp.preciovta.value);
      }
      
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
        /*let valDesc = (this.precvtaOrg * this.margenDs) / 100; 
        this.vnprec = this.precvtaOrg - valDesc;
        let newpvta = parseFloat(this.vnprec);
        this.formd.preciof.setValue(newpvta.toFixed(2));*/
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
      /*let valDesc = (this.precvtaOrg * vdscp) / 100; 
      this.vnprec = this.precvtaOrg - valDesc;
      newpvta = parseFloat(this.vnprec);
      this.formd.precioff.setValue(newpvta.toFixed(2));*/
    }else{
      this.maxDesc=false; this.dvpreciof=true;
      let valDesc = (this.precvtaOrg * vdscp) / 100; 
      this.vnprec = this.precvtaOrg - valDesc;
      newpvta = parseFloat(this.vnprec);
    }
    this.formd.preciof.setValue(newpvta.toFixed(2));
  }
  /** Change tipo de descuento */
  chDescuento(){
    let vtipod = this.formd.tipo.value; this.dvpreciof=false; this.emptyDesc=false; 
    this.maxDesc=false; this.userInc=false; this.claveStandar=false; this.errorClave=false;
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
  /**Cargar imagen de producto*/
  imgProducto(idpro){
    this._productoService.getImgProducto(idpro).subscribe(
        response => {
          this.showProd=false;
          this.urlimage='';
        },
        error => {
          this.urlimage = this.urlgl+"prod_showima/"+idpro;
          this.showProd=true;
        });
        
    //
    //console.log('url imagen' + this.urlimage) 
  }
  /**Actualizar cantidad en detalle de producto */
  updateCantVta(){
    this.submitp = true;
    if (this.edCantFrGr.invalid) {
      return;
    }else{
      this.submitp = false;
      //**Validar si cantidad ingresada no supera stock */
      let idpro = this.formed.idPro.value;
      let idalm = this.formed.idAlmc.value;
      let newct = parseFloat(this.formed.cantidad.value);
      let ventr = this.formed.entrega.value;
      let tipoform = this.formed.tipofrm.value;
      let cantOrg = parseFloat(this.formed.cantorig.value);
      let vdesclnia = 0;
      this._ventaService.getStockReal(idpro, idalm).subscribe(
        response => {
          if(response.status == 'Success'){
            if(response.type == 'Ok'){
              let stockr = parseFloat(response.stock);

              if(newct <= stockr){
                this.dvmdstock=false;
                let vprec = 0;
                if(this.dvstockProd){
                  this.dvstockProd=false;
                }
                if(tipoform == 'V'){
                  this.arrProducts[this.indexp].cantidad = newct;
                  this.arrProducts[this.indexp].entrega = ventr;
                  vprec = parseFloat(this.arrProducts[this.indexp].precio);
                  vdesclnia = parseFloat(this.arrProducts[this.indexp].vdescln);
                  // console.log('idx: ' + this.indexp)
                  //console.log('vdes: ' + vdesclnia)
                   //--validar nuevo descuento de linea
                  if(vdesclnia > 0){
                    if(cantOrg != newct){
                      let precor = parseFloat(this.vprecorg);
                      //console.log('vdesclnia: ' + vdesclnia)
                      if(precor > vprec){
                        let difpv = precor - vprec;
                        let nwdsln = difpv * newct;
                        this.arrProducts[this.indexp].vdescln = nwdsln;
                      }
                    }
                  }
                }else{
                  this.arrProductsc[this.indexp].cantidad = newct;
                  this.arrProductsc[this.indexp].entrega = ventr;
                  vprec = parseFloat(this.arrProductsc[this.indexp].precio);
                } 
                let nwimp = newct * vprec;
               
                if(tipoform == 'V'){
                  this.arrProducts[this.indexp].importe = nwimp.toFixed(2);
                }else{
                  this.arrProductsc[this.indexp].importe = nwimp.toFixed(2);
                }
                this.modalService.dismissAll();
                let vtot=0, vdescg=0;
                if(tipoform == 'V'){
                  this.arrProducts.map((pro)=>{
                    let vimp = parseFloat(pro.importe);
                    let vdespro = parseFloat(pro.vdescln);
                    vtot+=vimp;
                    vdescg+=vdespro;
                  });
                }else{
                  this.arrProductsc.map((pro)=>{
                    let vimp = parseFloat(pro.importe);
                    let vdespro = parseFloat(pro.vdescln);
                    vtot+=vimp;
                    vdescg+=vdespro;
                  });
                }
                let nwsub = vtot / 1.15;
                let nwisv = vtot - nwsub;
                this.formf.fcvta_subtotal.setValue(nwsub.toFixed(2));
                this.formf.fcvta_isv.setValue(nwisv.toFixed(2));
                this.formf.fcvta_total.setValue(vtot.toFixed(2));
                if(vdesclnia > 0){
                  this.formf.fcvta_descuento.setValue(vdescg.toFixed(2));
                }
              }else{
                this.dvmdstock=true;
              }
            }
          }
        },
        error => {
          console.log(error);
        });
    }
  }
   /**Actualizar identidad del cliente */
   updateIdCli(){
    this.submitid = true;
    let lgide = this.formid.identidad.value;
    
    if (this.edIdeFrGr.invalid) {
      return;
    }else if(lgide.length < 13){
      this.minIde=true;
      return;
    }else{
      this.submitid = false; this.minIde=false;
      this.formid.fcus_id.setValue(this.idlogusr);
      this._clienteService.updateId(this.edIdeFrGr.value).subscribe(
        response => {
          if(response.status == 'Success'){
            const swalWithBootstrapButtons = Swal.mixin({
              customClass: {
                confirmButton: 'btn btn-success',
                cancelButton: 'btn btn-danger ms-2'
              },
              buttonsStyling: false
            });
            swalWithBootstrapButtons.fire(
              'Actualizado!',
              'La identidad del cliente se actualizó correctamente.!',
              'success'
            );
            this.rsFrmid(); this.btnClient=false;
            this.formf.fccl_id.setValue('');
            this.getClientes();
          }
        },
        error => {
          console.log(error);
        });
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
            //--Cargar todas las ventas para el perfil administrador--
            this.getCvtas(0);
            this.getFvtas(0);
          }else{
            //--Cargar las ventas para un usuario específico--
            this.getCvtas(this.idlogusr);
            this.getFvtas(this.idlogusr);
          }
        }
      },
      error => {
        console.log(error);
      });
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
  /**Get Company */
  getCompany(){
    this._companyService.getCompany().subscribe(
      response => {
        if(response.status == 'Success'){
          this.baseCanje = parseFloat(response.company[0].fcco_base_canje);
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Listar facturas de ventas */
  getFvtas(idusr){
    this._ventaService.getVentaUsr(idusr).subscribe(
      response => {
        if(response.status == 'Success'){
          this.vtaData = response.sale;
          this.tableData = this.vtaData;
          for (let i = 0; i <= this.tableData.length; i++) {
            this.cthideme.push(true);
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
  /** Listar todas las cotizaciones de ventas */
  getCvtas(idusr){
    this._cotizaVtaService.getCotizaVentaUsr(idusr, 'V').subscribe(
      response => {
        if(response.status == 'Success'){
          this.ctvtaData = response.ctvta;
          this.cttableData = this.ctvtaData;
          for (let i = 0; i <= this.cttableData.length; i++) {
            this.cthideme.push(true);
          }
          this.servicecv.editCotizaCvta$ = this.ctvtaData;
          this.cttables$ = this.servicecv.tables$;
          this.cttotal$ = this.servicecv.total$;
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
          this.selectPro = response.product;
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
  /** change select estado */
  chEstado(){
    if(this.arrProducts.length > 0 ){
      this.dvbutton=true;
      let vsts = this.formf.fcvta_estado.value;
      let tpag = this.formf.fcvta_tipo.value;
      let totf = parseFloat(this.formf.fcvta_total.value)
      let toto = parseFloat(this.vtot)

      if(this.postform == 'Edit' && this.vcredito == 'Si' && totf == toto && vsts == 1 && tpag == 'Crédito'){
        this.dvbutton = false;
      }
      if(this.postform == 'Edit' && this.vcredito == 'Si' && totf == toto && vsts == 3 && tpag == 'Crédito'){
        this.vstsreg = false;
      }
      if(this.postform == 'Edit' && this.vcredito == 'Si' && totf == toto && vsts == 1 && tpag == 'Crédito'){
        this.vstsreg = true;
      }
    }
  } 
  /** change select clientes */
  chCli(){
    let idcli = this.formf.fccl_id.value; 
    this.vstsreg=false;
    this.formf.fcvta_tipo.setValue('Contado'); 
    this.formf.vcreditoac.setValue(0); 
    this.credEX=false; this.vcreditodisp = 0;
    if(idcli > 0){
      this.vcliente=false; 
      let infoCli = this.selectCl.find(({ id }) => id === idcli);

      this.vmayorista = infoCli.mayorista;
      
      let vident = infoCli.iden;
      this.formid.fccl_id.setValue(idcli);
      this.formid.identidad.setValue(vident);

      if(vident.length < 13 || vident < 0 || vident === '' || vident === null){
        this.btnClient=true;
      }else{
        this.btnClient=false;
      }
      this.vcredito = infoCli.credito;

      if(this.vcredito == 'Si'){
        this.vcreditodisp = infoCli.credisp;
        this.formf.vcreditoac.setValue(infoCli.credact); 
        this.vstsreg=true;
      }
      if(this.postform == 'Edit'){
        if(this.arrProducts.length > 0){
          this.dvbutton=true;
        }else{
          this.dvbutton=false;
        }
      }
    }else{
      this.dvrebaja=false; this.dvDescpr=false; this.showProd=false; this.vcliente=true;
      this.formf.fcpr_id.setValue(0);
      this.formf.preciof.setValue(0);
      this.formf.precio.setValue(0);
      this.formf.rebaja.setValue(0);
      this.formf.pcdescuento.setValue(0);
      this.formf.cantidad.setValue(0);
      this.formf.entrega.setValue('Si');
      this.txprecio="Precio de Venta";
    }
  }
  /** Establecer precio de venta de modal, como esta en el formulario original */
  resetFrmpv(){
    this.formd.preciovta.setValue(0);
    this.formd.usuario.setValue('');
    this.formd.clave.setValue('');
    this.formd.preciof.setValue(0);
    this.formd.precioff.setValue(0);
    this.modalService.dismissAll();
  }
  /** Establecer precio de venta de modal, como esta en el formulario original */
  rsFrmct(){
    this.formed.cantidad.setValue(0);
    this.formed.idPro.setValue(0);
    this.formed.idAlmc.setValue(0);
    this.submitc=false;
    this.modalService.dismissAll();
  }
  /** Reset form modal identidad */
  rsFrmid(){
    this.formid.identidad.setValue('');
    this.submitid=false;
    this.modalService.dismissAll();
  }
  /** Validar cambio de precio de venta en modal */
  updatePventa(){
    this.submitp = true;
    this.userInc=false; this.claveStandar=false; this.errorClave=false;

    if (this.mdVtaFrGr.invalid) {
      return;
    }else if(!this.tipoVal && this.formd.porctdesc.value == 0 || this.formd.porctdesc.value == ''){
      this.emptyDesc=true;
    }else{
      this.submitp = false; this.emptyDesc=false;
      if(this.tipoVal || this.maxDesc){
        //-Valor
        this._userService.adminUser(this.mdVtaFrGr.value).subscribe(
          response => {
            if(response.status == 'Success'){
              if(response.type == 'Ok'){
                let newpvta = 0;
                newpvta = parseFloat(this.formd.preciovta.value);
                
                this.rebModal = parseFloat(this.vprecorg) - newpvta;
                
                if(!this.dvrebaja){
                  this.formf.precio.setValue(newpvta.toFixed(2))
                }else{
                  this.formf.preciof.setValue(newpvta.toFixed(2))
                }
                this.modalService.dismissAll();
                this.btnrebaja=false;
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
                if(this.dvrebaja){
                  this.formf.preciof.setValue(newpvta.toFixed(2));
                }else{
                  this.formf.precio.setValue(newpvta.toFixed(2));
                }
                this.formd.tipo.setValue('Valor')
                this.modalService.dismissAll();
                //this.exProduct=false; 
                this.tipoVal=true;
              }
            }
          }
        )
      }
    }
  }
  /** Limpiar formulario de venta */
  cleanFv(){
    this.showProd=false;
    this.ngOnInit();
    this.getPerfUsr(this.idlogusr);
    this.getProductosExDs();
    this.getCompany();
  }
  /** change select productos */
  chProd(){
    let idprod = parseInt(this.formf.fcpr_id.value); this.costoProdto=0; 
    this.aplicarebj=false; this.btnrebaja=true; this.btnedprec=true;
    let dataProd = this.selectPr.find(({ id }) => id === idprod);

    if(dataProd){
      //console.log('datap: ' + JSON.stringify(dataProd))
      this.formf.cantidad.setValue(1);
      let multip = dataProd.multip;
      this.preccf=0;
      //--Validar si es multiprecio
      if(multip == 'No'){
        this.productMulti=false;
        //console.log('no multip');
        this.preccf = dataProd.precio * 1.15;
        this.chProds(1);
      }else{
        this.productMulti=true;
        this.multiprec();
      }
      //--establecer precio de costo final
      this.costoProdto = this.preccf;
      console.log('ch producto: ' + this.costoProdto)
    }else{
      this.urlimage='';
      this.showProd=false;
      this.arrDetPrecProducts=[];
      this.formf.preciof.setValue(0);
      this.formf.precio.setValue(0);
      this.formf.pcdescuento.setValue(0);
      this.formf.rebaja.setValue(0);
      this.formf.cantidad.setValue(0);
      this.formf.fcal_id.setValue('');
      this.formf.tabprecio.setValue(0);
    }
  }
  //--Chance Precio
  chPrecio(){
    let idtb = this.formf.tabprecio.value;
    let numUni=0, vcosto=0;
    this.arrDetPrecProducts.map((rwdp)=>{
      let idu = rwdp.id;
      if(idu == idtb){
        numUni = rwdp.totuni;
        vcosto = parseFloat(rwdp.pcosto); // costo sin isv individual (unidad, pie, etc)
      }
    });

    //--Establecer precio de costo
    //console.log('vcosto: ' + vcosto)
    let pcisv = vcosto * 1.15;
    //console.log('pcisv: ' + pcisv)
    //console.log('num uni: ' + numUni)
    let preccf = numUni * pcisv;
    this.costoProdto = preccf; //--establecer precio de costo mas isv de toda la caja, paquete, rollo, etc.
    this.chProds(2);
  }
  chProds(tpp){
    this.totUnGlob=false;
    let idprod = parseInt(this.formf.fcpr_id.value); 
    let idcliente = parseInt(this.formf.fccl_id.value);
    this.valmacen=false; this.empInvt=false; this.selectAlm=[];
    if(idprod > 0 && idcliente > 0){
      this.vproduct=false; this.prodex=false;
      this.vcantv=false; this.vcantm=false; this.stockn=false; this.stockv=false;
      this.dvDescpr=false; this.vdslinea=false; this.dvrebaja=false; this.precvorig=0;
      
      //console.log('idPROD: ' + idprod)
       //--Establecer precio de costo y venta
       let dataProd = this.selectPr.find(({ id }) => id === idprod);
       //console.log('dataPROD: ' + JSON.stringify(dataProd))
       let vicon =  dataProd.icon;
       
       if(vicon != 'product.jpg'){
          this.imgProducto(idprod);
          this.showProd=true;
       }else{
        this.showProd=false;
       }
       let apDesc = parseFloat(dataProd.dlinea);
       let precv = 0;
       this.precvorig=parseFloat(dataProd.preciov);

      if(this.vmayorista == 'No'){
       // console.log('no mayorista')
        if(tpp == 1){
          precv = parseFloat(dataProd.preciov);
        }else{
          let idtbp = this.formf.tabprecio.value;

          this.arrDetPrecProducts.map((arrp)=>{
            let idpr = arrp.id;
            if(idtbp == idpr){
              precv = arrp.valor;
            }
          });
        }
        this.formf.precio.setValue(precv); //-establecer precio original de venta
       // console.log('precioVT: ' + this.formf.precio.value)
        this.mdVtaFrGr.controls.preciovta.setValue(precv);
        this.txprecio = "Precio de Venta";
      }else{
        //console.log('es mayorista')
        precv = parseFloat(dataProd.preciomy);
        if(precv > 0){
          this.formf.precio.setValue(precv); //-Establecer precio original de venta
          this.mdVtaFrGr.controls.preciovta.setValue(precv);
          this.txprecio = "Precio de Venta Mayoreo";
        }else{
          precv = parseFloat(dataProd.preciov);
          this.formf.precio.setValue(precv); //-Establecer precio original de venta
          this.mdVtaFrGr.controls.preciovta.setValue(precv);
          this.txprecio = "Precio de Venta";
        }
        if(this.cventa){
          this.exProductc=true;
        }else{
          this.exProductc=false;
        }
      }
      this.formf.precioc.setValue(dataProd.precio);
      this.textim=dataProd.nombre;
       
       //if(apDesc > 0 && this.vmayorista == 'No'){ --modificado el 1/12/2025
      if(apDesc > 0 ){
        //console.log('si aplica')
        //this.dvDescpr=true; 
        this.dvrebaja=true;
        this.formf.pcdescuento.setValue(dataProd.pcdlinea)
        this.formf.rebaja.setValue(apDesc.toFixed(2))
        /*let precf = precv - apDesc;
        this.formf.preciof.setValue(precf.toFixed(2))*/ //--modificado el 27/5/2026
        this.formf.preciof.setValue(precv.toFixed(2));
        this.vpcdesclinea = dataProd.pcdlinea;
        this.exProduct=false;
       }else{
        //console.log('no aplica')
        this.dvDescpr=false; this.vdslinea=false; this.dvrebaja=false;
        this.formf.descuento.setValue(0);
        this.formf.pcdescuento.setValue(0)
       }
       let excprod = this.selectProExc.find(({ id }) => id === idprod);

      if(excprod){
        this.exProduct=false;
      }else{
        this.exProduct=true;
      }
       //--Cargar almacenes asignados al producto seleccionado
      this.getAlmacenes(idprod, 'first');
    }else{
      this.exProduct=false; this.dvrebaja=false; this.dvDescpr=false; this.showProd=false; this.vcliente=true;
      this.formf.fcpr_id.setValue(0);
      this.formf.preciof.setValue(0);
      this.formf.precio.setValue(0);
      this.formf.rebaja.setValue(0);
      this.formf.pcdescuento.setValue(0);
      this.formf.cantidad.setValue(0);
      this.formf.entrega.setValue('Si');
      this.txprecio="Precio de Venta";
      this.precvtaOrg = 0;
      this.vprecorg = 0;
    }
  }
  //--Consultar tabla de precios de un producto
  multiprec(){
    let idpro = parseInt(this.formf.fcpr_id.value);
    let arrPrec = []; this.arrDetPrecProducts=[];
      if(idpro > 0){
        this._productoService.getTpProducto(idpro).subscribe(
        response => {
          if(response.status == 'Success'){
             var idrow=0;
            if(response.type == 'Ok'){
              arrPrec = response.product;
              this.arrDetPrecProducts = response.product;

              let datPrec = this.arrDetPrecProductst.find((producto) => producto.idpro === idpro);
             
              if(!datPrec){
                arrPrec.map((vprc)=>{
                  this.arrDetPrecProductst.push({idpro: idpro, valor:vprc.valor, unidad:vprc.unidad, estado:vprc.estado, mayorista:vprc.mayorista, totuni:vprc.totuni, id:vprc.id});
                  idrow+=1;
                });
              }
            }
            this.chProds(2);
          }
        },
        error => {
          console.log(error);
        });
      }
  }
  /** change select tipo de pago */
  chTipo(){
    this.getClientes();
    let idcli = this.formf.fccl_id.value;
    let stsf = this.formf.fcvta_estado.value;
    var datcli = this.selectCl.find(({ id }) => id === idcli);
    var creditoDispon = parseFloat(datcli.credisp);
    this.vcreditodisp = creditoDispon;

    let tpago = this.formf.fcvta_tipo.value; this.credEX=false;
    let tventa = parseFloat(this.formf.fcvta_total.value);
    let vsts = this.formf.fcvta_estado.value;
    let dispon = 0;
    if(this.postform=='New'){
      if(tpago == 'Crédito'){
        dispon = creditoDispon - tventa;
      } 
    }else{
      if(tpago == 'Crédito' && this.vcredito == 'Si' && vsts == 1){
        let toto = parseFloat(this.vtot)
        
        if(toto == tventa){
          this.credEX = false;
          this.dvbutton=false;
        }else{
          let difv=0;
          if(toto < tventa){
            difv = tventa - toto;
            dispon = creditoDispon - difv;
          }else{
            difv = toto - tventa;
            dispon = creditoDispon + tventa;
          } 
        }
      }
      if(tpago == 'Crédito' && vsts == 1){
        if(this.arrProducts.length > 0 && tventa > 0){
          this.dvbutton = true;
          this.formf.new_credito.setValue(tventa.toFixed(4))
        }else{
          this.dvbutton = false;
        }
      }
    }

    //--Verificar si cliente tiene crédito disponible--
    if(tpago == 'Crédito' && this.vcredito == 'Si' && dispon < 0){
      if(stsf == 1){
        //--crédito-registrada
        this.credEX=true;
      }else{
        //--crédito-cancelada
        this.credEX=false;
      }
    }else{
      if(this.arrProducts.length > 0 && tpago == 'Contado'){
        this.dvbutton = true;
        if(this.cotzVenta){
          this.dvbuttonct=true;
        }
      }
    }
  }
  /** change select descuento de linea */
  chDsLinea(){
    let pcdslin = parseFloat(this.formf.pcdescuento.value); //--descuento permitido
    let dslin = parseFloat(this.formf.descuento.value); //--descuento ingresado

    if(dslin > pcdslin){
      this.vdslinea = true;
    }else{
      this.vdslinea = false;
    }
  }
  /** Consultar almacenes de un producto específico */
  getAlmacenes(idpro, tp){
    var selecAlm =[]; 

    this._almacenService.getAlmacenProd(idpro, this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            if(tp == 'first'){
              this.formf.fcal_id.setValue('');
              selecAlm = response.almacen;
              
              var idalmp=0;
              
              selecAlm.map((alm)=>{
                let alpr = alm.almp;
                
                if(alpr=='Si'){
                  idalmp = alm.id;
                  this.formf.fcal_id.setValue(idalmp)
                  return;
                }
              });
              //--si hay existencia en almacen principal, se consulta el stock del producto en el almacen principal
              if(idalmp > 0){
                if(!this.noBorrar && idpro != this.idProBorrar){
                  this.getStockProd(idpro, idalmp, selecAlm);
                }else{
                  let vstk=0;
                  selecAlm.map((rwp)=>{
                    let idal = rwp.id;
                    if(idal == idalmp){
                      vstk += parseFloat(rwp.stock); 
                    }
                  });
                  this.stockProd = vstk;
                  this.selectAlm = selecAlm;
                  this.selectAlmc = selecAlm;
                }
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
                this.formf.fcal_id.setValue(idacn);
                if(!this.noBorrar && idpro != this.idProBorrar){
                  this.getStockProd(idpro, idacn, selecAlm);
                }else{
                  let vstk=0;
                  selecAlm.map((rwp)=>{
                    let idal = rwp.id;
                    if(idal == idalmp){
                      vstk += parseFloat(rwp.stock); 
                    }
                  });
                  this.stockProd = vstk;
                  this.selectAlm = selecAlm;
                  this.selectAlmc = selecAlm;
                }
              }
            }else{
              this.selectAlmc = response.almacen;
            }
          }else{
            //console.log('No hay almacenes agregados para el producto seleccionado!');
            //selecAlm.push({id:0, almacen:'Sin almacén'});
            //this.selecAlm = selecAlm;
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
    //console.log('idpro: '+idpro + ' -> '+ idalm + ' -> '+ JSON.stringify(arrAlm))
    let arrProductFact=[];
    this.stockProd = 0;
    this._productoService.getProductoStk(idpro, idalm, 'Nventa').subscribe(
      response => {
        if(response.status == 'Success'){
          //console.log('stock pro: ' + JSON.stringify(response))
          if(response.type == "Ok" ){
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
              let vstk=0;
              arrAlm.map((rwp)=>{
                let idal = rwp.id;
                if(idal == idalm){
                  vstk += parseFloat(rwp.stock); 
                }
              })
              this.stockProd = vstk;
            }
          }else{
            let vstk=0;
            arrAlm.map((rwp)=>{
              let idal = rwp.id;
              if(idal == idalm){
                vstk += parseFloat(rwp.stock); 
              }
            })
            this.stockProd = vstk;
          }
          this.selectAlm = arrAlm;
          this.selectAlmc = arrAlm;
          /*this.formf.fcal_id.setValue(idalm);

         console.log('final: ' + JSON.stringify(arrAlm))
          console.log('stockprod: ' + this.stockProd)*/
        }
      },error => {
          console.log(error);
      });
  }  
  /** Cambio en almacén form principal */
  chAlmacen(){
    let idalmc = parseInt(this.formf.fcal_id.value);
    this.stockv=false;
    let idPro = parseInt(this.formf.fcpr_id.value);
    if(idalmc <=0 || !idalmc){
      this.valmacen=true;
    }else{
      //-consultar stock actual fisico en almacenes para tener un dato mas reciente por si el formulario ha quedado abierto
      this._almacenService.getAlmacenProd(idPro, this.idsucursal).subscribe(
        response => {
          if(response.status == 'Success'){
            if(response.type == 'Ok'){
              this.stockFisico=[];
              this.stockFisico = response.almacen;
              this.stockFisico.map((rowp)=>{
                let idac = parseInt(rowp.id);
                if(idac == idalmc){
                  this.stockProd = parseFloat(rowp.stock)
                }
              });
              //this.getStockProd(idPro, idalmc, this.stockFisico);
            }else{
              //--No se encontraron almacenes
            }
          }
        }, error => {
        console.log(error);
      });
    }
  }
  /** change select cantidad */
  chCant(){
    let vcant = this.formf.cantidad.value;
    //console.log('stockprod: ' + this.stockProd)
    //console.log('cant: ' + vcant)
    if(vcant > 0){
      this.vcantv = false;
      this.vcantm = false;
      if(vcant > this.stockProd){
        this.stockn = true;
      }else{
        this.stockn = false;
      }
    }else if(vcant <= 0){
      if(this.stockProd > 0){
        this.vcantm = true;
        this.vcantv = false;
        this.stockn = false;
        this.stockv = false;
      }else{
        this.stockn = false;
        this.vcantm = false;
        this.vcantv = false;
        this.stockv = true;
      }      
    }
  }
  /** Consultar stock de producto especifico */
  getStockPro(idPro, idalmc){
    //-consultar stock actual fisico en almacenes
    this._almacenService.getAlmacenProd(idPro, this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.stockFisico = response.almacen;
            if(!this.noBorrar && idPro != this.idProBorrar){
              console.log('se rebajaaa...')
              this.getStockProd(idPro, idalmc, this.stockFisico);
            }else{
              console.log('no rebaja producto en espera de cobro')
            }
          }
        }
      }, error => {
      console.log(error);
    });
  }
  //--Aplicar rebaja de producto
  aplicaReb(){
    let vreb = parseFloat(this.formf.rebaja.value);
    let vprec = parseFloat(this.formf.preciof.value);
    let nwprec = vprec - vreb; this.aplicarebj=false;

    if(nwprec > 0){
      this.formf.preciof.setValue(nwprec);
      this.aplicarebj=true; this.btnrebaja=false; this.btnedprec=false;
    }
  }
  //--Agregar producto a la tabla detalle--//
  addProduct(frm){
    let cantpr = parseFloat(this.formf.cantidad.value);
    let idpdto = this.formf.fcpr_id.value;
    let idalmc = parseInt(this.formf.fcal_id.value);
    let vprecv = parseFloat(this.formf.precio.value);
    this.vproduct=false; this.valmacen=false;
    let idunis = parseInt(this.formf.tabprecio.value);
    let preco=0;
    this.totUnGlob=false;
    if(cantpr <= 0){
      this.vcantm=true;
      return;
    }else if(vprecv < this.costoProdto){ //-- Validar que precio de venta no sea menor que precio de costo
      this.precmenor=true;
    }else if(idpdto <= 0 || idpdto == ''){
      this.vproduct=true;
      return;
    }else if(!idalmc || idalmc <= 0 || idalmc == null){
      this.valmacen=true;
    }else if(this.stockProd < cantpr){
      //console.log('aqui cant...')
      this.stockn=true;
      return;
    }else if(this.vdslinea){
      return;
    }else if(vprecv <=0 || !vprecv || vprecv == null){
      this.precempty=true;
      return;
    }else{
      let idprod = parseInt(this.formf.fcpr_id.value);  this.precmenor=false;
      let findAl = this.selectAlm.find(({ id }) => id === idalmc);
      let dataProd = this.selectPr.find(({ id }) => id === idprod);
      var multip = dataProd.multip; this.totunig=0;
      //--Validar si producto tiene multiprecio
      if(multip == 'Si'){
        //--Si es un producto con varios precios
        let stockSelec = parseFloat(findAl.stock); // Stock tienda seleccionada
        //console.log('stock tienda: ' + stockSelec)
        let idtbprec = parseInt(this.formf.tabprecio.value);
        let dataProdtb = this.arrDetPrecProducts.find(({ id }) => id === idtbprec);
        this.totunisl = parseInt(dataProdtb.totuni); //total unidades por bolsa/paquete/caja de tabla de precio seleccionado
        this.totunig = cantpr * this.totunisl; //--total unidades segun cantidad de caja/bolsa/paquete a facturar
        //--establecer costo neto total de la venta
        
        preco = cantpr * this.costoProdto;

        let difUnidsl = stockSelec - this.totunig;
        //console.log('stockselec: ' + stockSelec)
        //console.log('totunig: ' + this.totunig)
        //console.log('suma unidades en paquete/bolsa: ' + this.totunig)
        if(difUnidsl >= 0){
          this.totUnGlob=false;
        }else{
          this.totUnGlob=true;
        }
      }else{
        preco = this.costoProdto * cantpr;
      }
      if(this.totUnGlob == false){
        this.stockn=false; this.valmacen=false; this.vdslinea=false; this.precempty=false;
        let idcli = this.formf.fccl_id.value;

        let prec = 0;
        // if(this.dvrebaja && this.vmayorista=='No'){ //modificado, el 1/12/2025
        if(this.dvrebaja){
          prec = parseFloat(this.formf.preciof.value);
        }else{
          prec = parseFloat(this.formf.precio.value);
        }
      
        let precvta=prec; 
        let tipov = this.formf.fcvta_tipo.value;
        
        //------------------total global-------------------//
        let ttot = parseFloat(this.formf.fcvta_total.value)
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
          this.vproduct=false; this.vcliente=false; this.vcantm=false; this.vcantv=false;
          let findPr = this.arrProducts.find(({ id }) => id === idprod);
          
          //console.log('idal: ' + idalmc)
          //console.log('almc: ' + JSON.stringify(this.selectAlm))
          let nalmacen = findAl.nombre;
          
          if(findPr){
            this.prodex=true;
            return;
          }else{
            this.prodex=false;
            /** validar si se aplica un descuento de linea */
            let pcdslin = parseFloat(this.formf.pcdescuento.value); //--descuento permitido
            //let dslin = parseFloat(this.formf.descuento.value); //--descuento ingresado

            let vdesc = 0, vdescpro = 0, vdslinea = 0;
            
            if(this.dvrebaja && this.aplicarebj==true){
              this.dslinea = 'Si';
              vdesc=parseFloat(this.formf.fcvta_descuento.value);
              
              this.totreb = (parseFloat(this.formf.rebaja.value) + this.rebModal) * cantpr;
              let nwdesc = vdesc + this.totreb;
              this.formf.fcvta_descuento.setValue(nwdesc.toFixed(2));
              //console.log('si - dvrebaja')
            }else{
              if(this.rebModal > 0){
                this.dslinea='Si';
                vdesc=parseFloat(this.formf.fcvta_descuento.value);
              
                this.totreb = (parseFloat(this.formf.rebaja.value) + this.rebModal) * cantpr;
                let nwdesc = vdesc + this.totreb;
                this.formf.fcvta_descuento.setValue(nwdesc.toFixed(2));
                //console.log('no - dvrebaja')
              }
            }

            if(pcdslin > 0 && !this.dvrebaja){
              this.dslinea = 'Si';
              vdesc = pcdslin / 100;
              vdescpro = prec * vdesc;
              prec -= vdescpro;
              let descvta = parseFloat(this.formf.fcvta_descuento.value);
              let descvtaf = (descvta) + (vdescpro * cantpr);
              vdslinea = vdescpro * cantpr;
              this.formf.fcvta_descuento.setValue(descvtaf.toFixed(4))
            }else{
              //console.log('p1' + this.precvorig)
              //console.log('p2' + prec)
              if(this.precvorig > prec){
                let vdifc = this.precvtaOrg - prec;
                vdslinea = vdifc * cantpr;
              }
            } 

            let vimporte = cantpr * prec;
            let vtotal = ttot + vimporte;
            let vsub = vtotal / 1.15;
            let visv = vtotal - vsub;
            this.vtot = vtotal;
            this.rebModal=0;

            //--Validar disponibilidad de crédito y total de la factura
            if(tipov == 'Crédito' && this.vcredito == 'Si' && vtotal > this.vcreditodisp){
              this.credEX=true;
              return;
            }else{
              this.vcliente=false; this.vproduct=false; this.vcantv=false; this.vcantm=false; this.prodex=false;
              let ventrega = this.formf.entrega.value;
              let infoPro = this.selectPr.find(({ id }) => id === idprod);
              //console.log('infoPro: ' + JSON.stringify(infoPro))
              
              if(frm == 'V'){
                this.arrProducts.push({id: infoPro.id, codigo: infoPro.codigo, nombre: infoPro.producto, cantidad: cantpr, preoriginalvta:this.precvorig, preciovta: precvta, precio: prec, precioc:preco.toFixed(2), pcdescln: vdesc, vdescln: vdslinea, importe:vimporte.toFixed(4), idalm:idalmc, almacen:nalmacen, entrega:ventrega, iduni:infoPro.iduni, idunis:idunis, multip:multip});
              }else{
                this.arrProductsc.push({id: infoPro.id, codigo: infoPro.codigo, nombre: infoPro.producto, cantidad: cantpr, preoriginalvta:this.precvorig, preciovta: precvta, precio: prec, precioc:preco.toFixed(2), pcdescln: vdesc, vdescln: vdslinea, importe:vimporte.toFixed(4), idalm:idalmc, almacen:nalmacen, entrega:ventrega, iduni:infoPro.iduni, idunis:idunis, multip:multip});
              }
              if(this.postform == 'Edit'){
                this.modetalle=true; this.dvbutton=true;
              }
              console.log('array products: ' + JSON.stringify(this.arrProducts))
              this.selectAlm=[]; 
              this.dvDescpr=false; this.showProd=false;
              this.formf.fcal_id.setValue('')
              this.formf.fcpr_id.setValue('')
              this.formf.cantidad.setValue(1)
              this.formf.precio.setValue(0)
              this.formf.fcvta_subtotal.setValue(vsub.toFixed(4))
              this.formf.fcvta_isv.setValue(visv.toFixed(4))
              this.formf.fcvta_total.setValue(vtotal.toFixed(4))
              this.formf.descuento.setValue(0)
              this.formp.preciovta.setValue(0);
              this.formf.tabprecio.setValue(0);
              this.productMulti=false; this.stockv=false;
              this.dvbutton=true; this.dvrebaja=false; this.exProduct=false; this.cventa=false;
              this.formf.entrega.setValue('Si')
              if(this.cotzVenta){
                this.dvbuttonct=true;
              }
            }
          }
        }
      }//--fin totUnGlob
    }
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
  /** Eliminar producto de la tabla temporal */
  delProduct(idx, impt, tp){  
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
          let vtot=0;
          if(tp == 'V'){
            //--verificar si al momento de eliminar, es una factura nueva o una que esta siendo modificada
            if(this.postform == 'Edit'){
              //--Establecer parametros para que el inventario del producto no se rebaje de la venta en espera
              this.noBorrar=true;
              this.idProBorrar=this.arrProducts[idx].id;
            }
            //--Eliminar fila de la tabla temporal
            this.arrProducts.splice(idx, 1);
          
            this.arrProducts.map((pro)=>{
              let vimp = parseFloat(pro.importe);
              vtot+=vimp;
            });
          }else{
             this.arrProductsc.splice(idx, 1);
          
            this.arrProductsc.map((pro)=>{
              let vimp = parseFloat(pro.importe);
              vtot+=vimp;
            });
          }
          
          let nwsub = vtot / 1.15;
          let nwisv = vtot - nwsub;
          this.vsub=nwsub;
          this.visv=nwisv;
          this.vtot=vtot;
          this.formf.fcvta_subtotal.setValue(nwsub.toFixed(2));
          this.formf.fcvta_isv.setValue(nwisv.toFixed(2));
          this.formf.fcvta_total.setValue(vtot.toFixed(2));

          this.credEX=false; this.dvstockProd=false;
          if(this.arrProducts.length <= 0){
            this.dvbutton=false; this.dslinea='No';
            this.formf.fcvta_tipo.setValue('Contado')
            this.formf.fcvta_descuento.setValue(0)
            if(this.formf.orgcotiza.value == 'Si'){
              this.dvbuttonct=false;
            }
            if(this.formf.fccl_id.value == ''){
              this.vstsreg=false;
            }
          }else{
            //--Actualizar el total descuento
            let sumDesc=0;
            this.arrProducts.map((prod)=>{
              let vdspro = prod.vdescln;
              let vtotd=0;
              if(vdspro > 0){
                vtotd = vdspro * prod.cantidad;
              }
              sumDesc += vtotd;
            });
            this.formf.fcvta_descuento.setValue(sumDesc.toFixed(4));
            this.dvbutton=true;
            if(this.formf.orgcotiza.value == 'Si'){
              this.dvbuttonct=true;
            }
          }
        } 
      });
  }
  /** Verificar stock disponible de producto menos pendiente de cobro */
  /*getStockProdg(idpro, idalm){
    this.stockProdg = 0;
    this._productoService.getProductoStk(idpro, idalm, 'Cventa').subscribe(
      response => {
        if(response.status == 'Success'){
          this.stockProdg = response.product;
          console.log('stock gl: ' + this.stockProdg)
        }
      },error => {
        console.log(error);
    });
  }*/
  /** Registrar/Actualizar cotizaciones de venta */
  SubmitVta(tvta){
    /** Validar si venta es igual o mayor al valor base para acumulación de puntos */
    let tventaf = parseFloat(this.formf.fcvta_total.value);
    var idcli = this.formf.fccl_id.value;
    this.formf.fcvta_puntos.setValue('No');

    if(idcli < 0 || idcli === '' || idcli === null){
      this.vcliente = true;
      return;
    }else{
      this.vcliente = false;
    }

    if(tventaf >= this.baseCanje){
      /**Validar si el cliente seleccionado tiene registrada su identidad  */
      let datacl = this.selectCl.find(({ id }) => id === idcli);
      let vident = datacl.iden;
      let stside=0;
      if(vident){
        if(vident.length < 13 || vident < 0){
          stside=0;
        }else{
          stside=1;
        }
      }else{
         stside=0;
      }
      
      if(stside == 0){
        const swalWithBootstrapButtons = Swal.mixin({
          customClass: {
            confirmButton: 'btn btn-success',
            cancelButton: 'btn btn-danger ms-2'
          },
          buttonsStyling: false
        });
      
        swalWithBootstrapButtons
          .fire({
            title: "Cliente no tiene registrada su identidad, no se acumularán puntos por ésta venta!",
            text: '¿Desea continuar?',
            icon: 'question',
            confirmButtonText: "Continué sin acumular",
            cancelButtonText: 'No, cancelar proceso!',
            showCancelButton: true
          })
          .then(result => {
            if (result.value) {
              this.formf.fcvta_puntos.setValue('No');
              this.regVenta(tvta, idcli);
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
        this.formf.fcvta_puntos.setValue('Si');
        this.regVenta(tvta, idcli);
      }
    }else{
      this.regVenta(tvta, idcli);
    }
  }
  //Registrar venta--
  regVenta(tvta, idcli){
    /**Validar si se crea la venta desde una cotización */
    let cotVta = this.formf.orgcotiza.value;
    let validStock='Si';
    if(cotVta == 'Si'){
      /** Revisar si hay stock para productos agregados al detalle */
      for(let producto in this.arrProductsc){
        /*console.log('fila> ' + JSON.stringify(this.arrProductsc[producto]))
        console.log('fila2> ' + this.arrProductsc[producto].cantidad)
        if(this.arrProductsc[producto].codigo === 'FCELEL01077'){
          console.log("Se encontró codigo");
          break;
        }*/
        let nompro = this.arrProductsc[producto].codigo + '-> ' + this.arrProductsc[producto].nombre;
        let cant = parseFloat(this.arrProductsc[producto].cantidad);
        let stock = parseFloat(this.arrProductsc[producto].stockds);

        if(cant > stock){
          this.stockProducto = nompro;
          this.dvstockProd=true;
          this.tbstockds=stock;
          this.cantCotiza=cant;
          validStock = 'No';
          break;
        }else{
          this.dvstockProd=false;
          this.tbstockds=0;
          this.cantCotiza=0;
          validStock = 'Si';
        }
      }
    }
    
    if(validStock == 'Si'){
      this.formf.fcus_id.setValue(this.idlogusr)
      
      this.fsubtotal = parseFloat(this.formf.fcvta_subtotal.value);
      this.fisv = parseFloat(this.formf.fcvta_isv.value);
      this.ftotal = parseFloat(this.formf.fcvta_total.value);
      let orgct = this.formf.orgcotiza.value;
      let tpago = this.formf.fcvta_tipo.value; 
      var dispon = 0; this.credEX=false;

      var datcli = this.selectCl.find(({ id }) => id === idcli);
      var creditoActual = parseFloat(datcli.credact);
      var creditoDispon = parseFloat(datcli.credisp);
      var newsaldo = 0, difvta = 0;

      if(tpago == 'Crédito' && this.vcredito == 'Si'){
        this.getClientes(); //--Refrescar saldo actual del cliente
        datcli = this.selectCl.find(({ id }) => id === idcli);
        creditoActual = parseFloat(datcli.credact);
        creditoDispon = parseFloat(datcli.credisp);
        var stsvta = this.formf.fcvta_estado.value; //--obtener estado actual de factura
        
        this.vcreditodisp = datcli.credisp; //--crédito disponible
        this.formf.vcreditoac.setValue(datcli.credact) //--crédito actual

        if(this.postform=='New'){
          //--nueva factura al crédito
          dispon = creditoDispon - this.ftotal;
          newsaldo = creditoActual + this.ftotal;
        }else{
          //--edita factura de venta al crédito
          //--verifica estado
          if(stsvta == 3){
            //--Se cancela factura al credito, se resta el total original de la factura al saldo actual del cliente
            newsaldo = creditoActual - parseFloat(this.vtot); //-- disminuye saldo actual del cliente
            dispon = creditoDispon + parseFloat(this.vtot); //-- se suma al credito disponible el total de la venta original
          }else{
            //--Estado de factura como registrada
            if(this.vtot < this.ftotal){ 
              //--Total de factura original menor al total de la nueva factura
              difvta = this.ftotal - this.vtot;
              newsaldo = creditoActual + difvta;
              dispon = creditoDispon - newsaldo;
            }else if(this.vtot > this.ftotal){
              //--Total de factura original mayor al total de nueva factura
              difvta = this.vtot - this.ftotal;
              newsaldo = creditoActual - difvta;
              dispon = creditoDispon + newsaldo;
            }else{
              //--Total de factura original igual al total de nueva factura
              newsaldo = creditoActual;
              dispon = creditoDispon;
            }
          }  
        } 
      }else if(tpago == 'Crédito' && this.vcredito == 'No'){
        //--Factura orginal al contado y se deja en crédito
        newsaldo = this.ftotal;
      }else{
        if(this.vcredito == 'Si'){
          //--factura original al credito y se deja al contado
          //--Estado registrada o cancelada de factura al credito/contado, se resta el total original de la factura al saldo actual del cliente
          newsaldo = creditoActual - parseFloat(this.vtot); //-- disminuye saldo actual del cliente
          dispon = creditoDispon + parseFloat(this.vtot); //-- se suma al credito disponible el total de la venta original
        }
      }
      this.formf.new_credito.setValue(newsaldo);
      let idx = 0; var cantFc=0;
      //console.log('arrd: ' + JSON.stringify(this.arrDetPrecProducts))
      //--Comprobar productos con tabla de precios especial
      //console.log('arrProductos>> ' + JSON.stringify(this.arrProducts))
      this.arrProducts.map((fprod)=>{
        let codPro = fprod.id; //--Id de producto
        let iduni = fprod.iduni; //--Unidad base
        let idunis = fprod.idunis; //--Unidad seleccionada
        let cantp = fprod.cantidad;
        let vmulti = fprod.multip;
        /*console.log('base: ' + iduni)
        console.log('seleccionada: ' + idunis)
        console.log('multi:' + vmulti)*/
        if(vmulti == 'Si'){
          if(idunis<=0){
            console.log('menor a cero')
            idunis = iduni
          }
          
         // Filtrar codigo actual
          /*let datPrpro = [];
          datPrpro = this.arrDetPrecProductst.find((producto) => producto.idpro === codPro);
          console.log('solo codigo: ' + JSON.stringify(datPrpro))*/

          //let lineaunip = datPrpro.find((product) => product.id === idunis);
          //console.log('lineaunip: ' + JSON.stringify(lineaunip))
          var totunip = 0;
          this.arrDetPrecProductst.map((precio)=>{
            //console.log('row: ' + JSON.stringify(precio))
            let idprod = precio.idpro;
            let idud = precio.id;
            //console.log('comparar: ' + idprod + ' y ' + codPro)
            //console.log('comparar: ' + idud + ' y ' + idunis)
            if(idprod == codPro && idud == idunis){
              //console.log('----------encontrado: ' + precio.totuni)
              totunip = parseInt(precio.totuni);
            }
          });

          //var totunip = parseInt(lineaunip.totuni);

          if(idunis == 10){
            //--Arroba
            if(iduni == 4){
              //--Libra
              cantFc = cantp * 25;
            }else if(iduni == 10){
              //--arroba
              cantFc = cantp * 1;
            }

            this.arrProducts[idx].cantidad = cantFc;
          }else if(idunis == 2){
            //--Caja
            if(iduni == 1){
              //--Unidad
              cantFc = cantp * totunip;
            }else if(iduni == 2){
              //--caja
              cantFc = cantp * 1;
            }

            this.arrProducts[idx].cantidad = cantFc;
          }else if(idunis == 3){
            //--Bolsa
            if(iduni == 1){
              //--Unidad
              cantFc = cantp * totunip;
            }else if(iduni == 3){
              //--bolsa
              cantFc = cantp * 1;
            }

            this.arrProducts[idx].cantidad = cantFc;
          }
        }
        idx += 1;
      });
      //console.log('arr final: ' + JSON.stringify(this.arrProducts))
      if(tvta == 'V'){
        this.formf.detVenta.setValue(this.arrProducts)
      }else{
        this.formf.detVenta.setValue(this.arrProductsc)
      }
      if(tpago == 'Crédito' && this.vcredito == 'Si' && dispon < 0 ){
        this.credEX=true;
      } else{
        this.valmacen=false; this.vcliente=false;

        //--Text alert
        let vtitle='', btnconf='';
        if(this.postform == 'New'){
          vtitle = 'Se procederá al registro de la venta'
          btnconf = 'Si, Registrar venta!' 
        }else{
          vtitle = 'Se procederá a la actualización de la venta'
          btnconf = 'Si, Actualizar venta!' 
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
              //console.log('post: ' + JSON.stringify(this.VtaFrGr.value))
              if(this.postform == 'New'){
              //--Registrar producto
              //console.log('vta: ' + JSON.stringify(this.VtaFrGr.value))
              this._ventaService.register(this.token, this.VtaFrGr.value).subscribe(
                  response => {
                    if(response.status == 'Success'){                 
                      swalWithBootstrapButtons.fire(
                        'Guardado!',
                        'La factura de venta se creó correctamente.!',
                        'success'
                      );
                      if(this.idPerfil == 1){
                        //--Cargar todas las facturas de venta para el perfil administrador--
                        this.getFvtas(0);
                        if(orgct == 'Si'){
                          this.getCvtas(0);
                        }
                      }else{
                        //--Cargar las facturas de venta para un usuario específico--
                        this.getFvtas(this.idlogusr);
                        if(orgct == 'Si'){
                          this.getCvtas(this.idlogusr);
                        }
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
                  this.formf.modetalle.setValue('1')
                }
                //console.log('edit: ' + JSON.stringify(this.VtaFrGr.value))
                //--Actualizar cotización de venta
                this._ventaService.update(this.token, this.VtaFrGr.value).subscribe(
                  response => {
                   // console.log('resp edit: ' + JSON.stringify(response))
                    if(response.status == 'Success'){
                      swalWithBootstrapButtons.fire(
                        'Actualizado!',
                        'La factura de venta se actualizó correctamente.!',
                        'success'
                      );
                    }
                    if(this.idPerfil == 1){
                      //--Cargar todas las facturas de venta para el perfil administrador--
                      this.getFvtas(0);
                    }else{
                      //--Cargar las facturas de venta para un usuario específico--
                      this.getFvtas(this.idlogusr);
                    }
                    this.ngOnInit();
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
  }
  /** Actualizar información de la factura de venta */
  editVenta(cvta){
    //console.log('edit: ' + JSON.stringify(cvta))
    let idcl = parseInt(cvta.fccl_id)
    let infoCli = this.selectCl.find(({ id }) => id === idcl);
    let vident = infoCli.iden;
    this.formid.fccl_id.setValue(idcl);
    this.formid.identidad.setValue(vident);
    
    this.formf.fcpr_id.setValue('');
    this.selectAlm=[];
    this.formf.cantidad.setValue(1);
    this.formf.precio.setValue('');
    this.dvrebaja=false;
    this.dvDescpr=false;
    this.showProd=false; this.valmacen=false; this.empInvt=false; this.prodex=false; this.vproduct=false;
    this.vcantv=false; this.vcantm=false; this.stockn=false; this.stockv=false; this.btnClient=false;
    this.formf.entrega.setValue('Si');

    if(vident.length < 13 || vident < 0 || vident === '' || vident === null){
      this.btnClient=true;
    }else{
      this.btnClient=false;
    }
    //this.ngOnInit();
    //--Verificar que factura no haya sido cobrada
    this._ventaService.getVenta(cvta.fcvta_id).subscribe(
      response => {
        if(response.status == 'Success'){
          let vsts = response.sale[0].fcvta_estado;
          if(vsts == 1){
            //--No ha sido cobrada
            this.postform='Edit';  
            if(cvta.fcvta_tipo == "Contado"){
              this.dvEdCtv=true; 
            }else{
              this.dvEdCtv=false;
            }
            this.txsubmit = 'Actualizar Venta';
            let idcli = cvta.fccl_id;
            let vflete = cvta.fcvta_flete;
            this.vfecha = this.formatoFecha(3, cvta.fcvta_fecha_flete);
            this.formf.fcvta_id.setValue(cvta.fcvta_id)
            this.formf.fcvta_subtotal.setValue(cvta.fcvta_subtotal)
            this.formf.fcvta_isv.setValue(cvta.fcvta_isv)
            this.formf.fcvta_total.setValue(cvta.fcvta_total)
            this.formf.fcvta_descuento.setValue(cvta.fcvta_descuento)
            this.formf.fcvta_estado.setValue(cvta.fcvta_estado)
            this.formf.fcvta_tipo.setValue(cvta.fcvta_tipo)
            this.formf.fcvta_flete.setValue(vflete)
            this.formf.fccl_id.setValue(idcli)
            this.formf.fcvta_fecha_flete.setValue(this.vfecha);
            this.formf.fcvta_observacion.setValue(cvta.fcvta_observacion)
            this.formf.fcvta_puntos.setValue(cvta.fcvta_puntos)
            this.vtot = cvta.fcvta_total;
            if(vflete == 1){
              this.opcFlete=true;
              this.dvbutton=true;
            }else{
              this.opcFlete=false;
              this.dvbutton=false;
            }
            this.detProdVta(cvta.fcvta_id, 1);
            this.credCliente(idcli);
          }else{
            //--Ya se cobró
            this.getFvtas(this.idlogusr);
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  //--Consultar detalle de produtos de la factura de venta específica--
  detProdVta(idvt, tp){
    this._ventaService.getVentad(idvt).subscribe(
      response => {
        if(response.status == 'Success'){
          if(tp == 1){
            this.arrProducts = response.sale;
          }else{
            //--Detalle en modal
            this.arrProdmd = response.sale;
          }
        }
      },
      error => {
        console.log(error);
      });
  }  
  //--Verificar si cliente tiene crédito activo y disponible actualmente
  credCliente(idc){
    this._clienteService.getCliente(idc).subscribe(
      response => {
        if(response.status == 'Success'){
          let clicred = response.customer[0].fccl_credito;
          let vclicred = response.customer[0].creditods;
          if(clicred == 'Si' && vclicred > 0){
            this.vstsreg=true; this.dslinea='Si';
          }else{
            this.vstsreg=false; this.dslinea='No';
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Mostrar detalle de productos en factura de venta específica en modal */
  detVenta(vta){
    let cfecha = this.formatoFecha(2, vta.fcvta_fecha)
    let ffecha = this.formatoFecha(2, vta.fcvta_fecha_flete)
    this.vfactura = vta.cliente + ' - ' + cfecha + ' - Venta al: ' + vta.fcvta_tipo;
    this.DetVtaFrGr.controls.tbsubtotal.setValue(vta.vsub)
    this.DetVtaFrGr.controls.tbisv.setValue(vta.visv)
    this.DetVtaFrGr.controls.tbtotal.setValue(vta.vtot)
    this.DetVtaFrGr.controls.tbdescuento.setValue(vta.vdesc)
    let vfle = vta.fcvta_flete, txflete='';
    if(vfle == 0){
      txflete='No';
    }else{
      txflete='Si';
      this.DetVtaFrGr.controls.fechafle.setValue(ffecha)
    }
    this.DetVtaFrGr.controls.vflete.setValue(txflete);
    this.detProdVta(vta.fcvta_id, 2)
  }
  //--Registrar nuevo cliente--//
  regCliente(){
    this.submitc = true;

    if (this.clienteFrGr.invalid) {
      return;
    } else{
      this.clienteFrGr.controls.fcus_id.setValue(this.idlogusr); this.submitc = false;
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
            //console.log('data: ' + JSON.stringify(this.clienteFrGr.value))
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
  /** Convertir cotización en venta */
  ctzVenta(datacz){
    this.ngOnInit(); 
    this.getClientes(); 
    this.dsCliente=true; this.cotzVenta=true; this.dvbuttonct=true; this.dvbutton=false; this.cventa=true;
    this.formf.orgcotiza.setValue('Si')
    this.formf.fccv_id.setValue(datacz.fccv_id)
    this.formf.fcvta_subtotal.setValue(datacz.fccv_subtotal)
    this.formf.fcvta_isv.setValue(datacz.fccv_isv)
    this.formf.fcvta_total.setValue(datacz.fccv_total)
    this.formf.fccl_id.setValue(datacz.fccl_id)
    this.vtot = datacz.fccv_total;
    let infoCli = this.selectCl.find(({ id }) => id === datacz.fccl_id);
    this.vcredito = infoCli.credito;

    this.vmayorista = infoCli.mayorista;

    if(this.vcredito == 'Si'){
      this.vcreditodisp = infoCli.credisp;
      this.vstsreg=true;
    }else{
      this.vstsreg=false;
    }
    this.detProdCzVta(datacz.fccv_id)
  }
  //--Consultar detalle de cotización de venta específica para llenar tabla detalle--
  detProdCzVta(idct){
    this._cotizaVtaService.getCotizaVentad(idct).subscribe(
      response => {
        if(response.status == 'Success'){
          this.arrProductsc = response.ctvta;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Mostrar detalle de productos en cotización específica en modal */
  detCotizaVta(vcotz){
    let cfecha = this.formatoFecha(2, vcotz.fccv_fecha)
    this.vcotiza = vcotz.cliente + ' - ' + cfecha;
    this.DetcotizaVtaFrGr.controls.tbsubtotal.setValue(vcotz.vsub)
    this.DetcotizaVtaFrGr.controls.tbisv.setValue(vcotz.visv)
    this.DetcotizaVtaFrGr.controls.tbtotal.setValue(vcotz.vtot)
    this.detCotiza(vcotz.fccv_id)
  }
  //--Consultar detalle de cotización de venta específica para modal--
  detCotiza(idct){
    this._cotizaVtaService.getCotizaVentad(idct).subscribe(
      response => {
        if(response.status == 'Success'){
          this.arrCotProds = response.ctvta;
        }
      },
      error => {
        console.log(error);
      });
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
    let cfecha = '';
    if(tp == 1 || tp == 3){
      cfecha = yy +'-'+vm+'-'+vd
    }else{
      cfecha = vd +'-'+vm+'-'+yy 
    }

    return cfecha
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
  onSortcv({ column, direction }: SortEvent) {
    // resetting other headers
    this.headerscv.forEach(header => {
      if (header.sortable !== column) {
        header.direction = '';
      }
    });
    this.servicecv.sortColumn = column;
    this.servicecv.sortDirection = direction;
  }

  changeValue(i) {
    this.hideme[i] = !this.hideme[i];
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
            arrVtac.push({codigo: vta.codigo, nombre:vta.producto, cantidad:vta.cant, precio: 'L. ' + vta.pventa, importe: 'L. ' + vta.importe});
          });
          this.arrPdf = this.datafVenta(arrVtac);
          this.generaPdf(vcliente, vfecha, vdesc, vsubt, visv, vtot, vefec, vcamb, idfv, vtelef, vdirecc);
        }
      },
      error => {
        console.log(error);
      });
  }

  datafVenta(data: DataVenta[]):TableRow[]{
    return data.map(row=> [row.codigo, row.nombre, row.cantidad, row.precio, row.importe])
  }

  generaPdf(client, fh, dsc, sub, isv, tot, efec, camb, idfv, telef, direc){
    let vfecha = this.formatoFecha(2, fh)
    var docDefinition = {
      content: [
        {
          columns: [
             {
              margin: [15, 5, 0, 0],
              width: 135,
              height: 95,
              image:'data:image/png;base64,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pqampmY5194aTSxMtBzzNud5yqvG4/T0xI/3vZyEQBO6FUF6CR9JeJbkJcF7mXgH5xhKZC7PixnqzdwlIL4RCfNtbe1OSor5g9f/dgZ8JSwT1NQcA1tefWur72VDRFHHEG3z3Popr9SPunji3DRNmwNVOABgEVY2iQF2HFytAaDIeKLVlBrcW7hv/z9on/9fJ4SVgogk7WZr7+7mtrdxI+icNAh4nDpd2mut6NfU1NTU1BwbAtd+IUK3kBBNgYaRyFU5rkYCRbW6uggYSW2fey2Mmbn50l658rbhlYSa0xqBa29VmGklaGoNJGOrvfNLD3NFiC23FwshFLn5G58/X9fPmpqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqamvWFxl+oqak5IlW7Ebj2VgkAmGkRplPCwj6CbXtMdxkAcN0VHoAHEJ4HRh/X1NTU1NTU1JwQakW/pmZtCGzf0WoIeYEreMrr+AyfxP+RmvGPOu80kySQjCBJknEFbJGB2UXGzDiH74oi+yZ5O4NYeHZmZ5Hx/fjQR3Pg4278RA9orrytgVgp5NaiOWDMbA2Tnul9S33RzFZe9ryilxJUJtCMCD71AIDFnNEcMGw7PAeAm3/LA19x5QRrI0J4/Z2NKSXU7KJySAtG4SwAYGEvYbpByElCtgQi6Ya/EcCy31lNJitmWktlNv5exb1bBADgvP3he+7dIrC5kFjMGaotptpWzvZNhpsvzcc+uTHYviMGECOSDn7OD+tPxURZThUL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5L58VX3dq6mpqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqampqak5Ivm/GK2pva8iiVYAAAAASUVORK5CYII='
            },
            [
              {
                alignment: 'right',
                width: '*',
                text: 'FERRECAST',
                style: 'header'
              },
              {
                alignment: 'right',
                fontSize: 10,
                width: '*',
                text: 'Jardines, Taulabé, Comayagua, Honduras',
              },
              {
                alignment: 'right',
                fontSize: 10,
                width: '*',
                text: 'Tel. 9301-7078',
              },
              {
                alignment: 'right',
                fontSize: 10,
                width: '*',
                text: 'ventas@ferrecast.com',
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
                text: '\n Cliente: '+client
              }
            ]
          ]
        },
        {
          margin: [0, 10, 0, 0],
          alignment: 'center',
          fontSize: 7,
          table: {
            widths: [55, 255, 40, 60, 65],
            body: [
              [{text: 'CÓDIGO',fillColor: '#0b86c4', bold: true}, {text: 'PRODUCTO',fillColor: '#0b86c4', bold: true}, {text: 'CANTIDAD',fillColor: '#0b86c4', bold: true}, {text: 'PRECIO',fillColor: '#0b86c4', bold: true}, {text: 'IMPORTE',fillColor: '#0b86c4', bold: true}],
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
