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
  public urlgl: string;
  idlogusr: number; postform:string='New'; txsubmit:string; vsub:number; visv:number; vtot:any; vfactura:string; vimporte:number;
  dslinea:string; dsproducto:string; textim:string; dvmdstock:boolean; dvCantdet:boolean; margenDs:number; dvpreciof:boolean;
  tipoVal:boolean=true; emptyDesc:boolean; maxDesc:boolean; precvtaOrg:number; vnprec:any; reqClave:boolean; vprecorg:any;
  rebModal:number; MdPreciof:boolean; vmayorista:string; cventa:boolean; idsucursal:number; productMulti:boolean; precempty:boolean;
  // bread crumb items
  breadCrumbItems: Array<{}>;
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
  arrCotProds=[]; selecAlm=[]; stockFisico=[]; selectProExc=[]; arrDetPrecProducts=[];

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

    this.resetFrmcli(); this.vmayorista='No'; this.txprecio = "Precio de Venta"; this.productMulti=false; this.arrDetPrecProducts=[]; this.totUnGlob=false;
    this.submit = false; this.submitc = false; this.submitp = false; this.vproduct=false; this.vcantv=false; this.vcantm=false; this.vcliente=false; this.emptytb=false; this.modetalle=false; this.dvclicomp=false; this.vfcliente='';
    this.dvbutton=false; this.dvbuttonct=false; this.prodex=false; this.vsub=0; this.visv=0; this.vtot=0; this.arrProducts=[]; this.arrProductsc=[]; this.arrProdmd=[]; this.selectAlm=[]; this.selectAlmc=[]; this.arrCotProds=[];
    this.vimporte=0; this.totalf=0; this.dvEdCtv=false; this.dvident=false; this.dvrtn=false; this.nombrec=''; this.valmacen=false; this.vstsreg = false; this.stockProd=0; this.exProduct=false; this.exProductc=false;
    this.fsubtotal=''; this.fisv=0; this.ftotal=0; this.cotzVenta=false; this.vcotiza=''; this.vcredito='No'; this.vcreditodisp=0; this.credEX=false; this.newCred=0; this.showProd=false; this.minIde=false;
    this.stockn=false; this.stockv=false; this.vdslinea = false; this.vpcdesclinea=0; this.dslinea='No'; this.dvstockProd=false; this.stockProducto=''; this.dvrebaja=false; this.empInvt=false; this.btnClient=false;
    this.stockProdg = 0; this.dsCliente=true; this.tbstockds=0; this.cantCotiza=0; this.selecAlm=[]; this.claveStandar=false; this.errorClave=false; this.userInc=false; this.rebModal=0; this.MdPreciof=true; this.precempty=false;
    this.dvmdstock=false; this.dvCantdet=false; this.indexp=0; this.dvpreciof=false; this.precvtaOrg=0; this.tipoVal=true; this.reqClave=true; this.maxDesc=false; this.vfechaent=false; this.opcFlete=false; this.cventa=false;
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

      this._ventaService.getStockReal(idpro, idalm).subscribe(
        response => {
          if(response.status == 'Success'){
            if(response.type == 'Ok'){
              let stockr = parseFloat(response.stock);
              let cantreal = stockr + cantOrg;

              if(newct <= cantreal){
                this.dvmdstock=false;
                let vprec = 0;
                if(tipoform == 'V'){
                  this.arrProducts[this.indexp].cantidad = newct;
                  this.arrProducts[this.indexp].entrega = ventr;
                  vprec = parseFloat(this.arrProducts[this.indexp].precio);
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
                let vtot=0;
                if(tipoform == 'V'){
                  this.arrProducts.map((pro)=>{
                    let vimp = parseFloat(pro.importe);
                    vtot+=vimp;
                  });
                }else{
                  this.arrProductsc.map((pro)=>{
                    let vimp = parseFloat(pro.importe);
                    vtot+=vimp;
                  });
                }
                let nwsub = vtot / 1.15;
                let nwisv = vtot - nwsub;
                this.formf.fcvta_subtotal.setValue(nwsub.toFixed(2));
                this.formf.fcvta_isv.setValue(nwisv.toFixed(2));
                this.formf.fcvta_total.setValue(vtot.toFixed(2));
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
  }
  /** change select productos */
  chProd(){
    let idprod = parseInt(this.formf.fcpr_id.value); 
    let dataProd = this.selectPr.find(({ id }) => id === idprod);
    if(dataProd){
      //console.log('datap: ' + JSON.stringify(dataProd))
      let multip = dataProd.multip;
      if(multip == 'No'){
        this.productMulti=false;
        this.chProds(1);
        //console.log('no multip')
      }else{
        this.productMulti=true;
        this.multiprec();
      }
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
      this.dvDescpr=false; this.vdslinea=false; this.dvrebaja=false;
      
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

      if(this.vmayorista == 'No'){
        console.log('no mayorista')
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
        this.formf.precio.setValue(precv);
       // console.log('precioVT: ' + this.formf.precio.value)
        this.mdVtaFrGr.controls.preciovta.setValue(precv);
        this.txprecio = "Precio de Venta";
      }else{
        console.log('es mayorista')
        precv = parseFloat(dataProd.preciomy);
        if(precv > 0){
          this.formf.precio.setValue(precv);
          this.mdVtaFrGr.controls.preciovta.setValue(precv);
          this.txprecio = "Precio de Venta Mayoreo";
        }else{
          precv = parseFloat(dataProd.preciov);
          this.formf.precio.setValue(precv);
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
        let precf = precv - apDesc;
        this.formf.preciof.setValue(precf.toFixed(2))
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
    }
  }
  //--Consultar tabla de precios de un producto
  multiprec(){
     let idpro = parseInt(this.formf.fcpr_id.value);

      if(idpro > 0){
        this._productoService.getTpProducto(idpro).subscribe(
        response => {
          if(response.status == 'Success'){
            this.arrDetPrecProducts = [];
            if(response.type == 'Ok'){
              this.arrDetPrecProducts = response.product;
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
                this.formf.fcal_id.setValue(idacn)
                this.getStockProd(idpro, idacn, selecAlm);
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
            this.getStockProd(idPro, idalmc, this.stockFisico);
          }
        }
      }, error => {
      console.log(error);
    });
  }
  //--Agregar producto a la tabla detalle--//
  addProduct(frm){
    let cantpr = parseFloat(this.formf.cantidad.value);
    let idpdto = this.formf.fcpr_id.value;
    let idalmc = parseInt(this.formf.fcal_id.value);
    let vprecv = this.formf.precio.value;
    this.vproduct=false; this.valmacen=false;
    let idunis = parseInt(this.formf.tabprecio.value);
    this.totUnGlob=false;

    if(idpdto <= 0 || idpdto == ''){
      this.vproduct=true;
      return;
    }else if(!idalmc || idalmc <= 0 || idalmc == null){
      this.valmacen=true;
    }/*else if(this.stockProd < cantpr){
      this.stockn=true;
      return;
    }*/else if(this.vdslinea){
      return;
    }else if(vprecv <=0 || !vprecv || vprecv == ''){
      this.precempty=true;
      return;
    }else{
      
      let idprod = parseInt(this.formf.fcpr_id.value); 
      let findAl = this.selectAlm.find(({ id }) => id === idalmc);
      let dataProd = this.selectPr.find(({ id }) => id === idprod);
      var multip = dataProd.multip;
      //--Validar si producto tiene multiprecio
      if(multip == 'Si'){
        //--Si es un producto con varios precios
        let stockSelec = parseFloat(findAl.stock); // Stock tienda seleccionada
        let idtbprec = parseInt(this.formf.tabprecio.value);
        let dataProdtb = this.arrDetPrecProducts.find(({ id }) => id === idtbprec);
        let totunisl = parseInt(dataProdtb.totuni); //total unidades de tabla de precio seleccionado
        let totunig = cantpr * totunisl;
        let difUnidsl = stockSelec - totunig;
        if(difUnidsl >= 0){
          this.totUnGlob=false;
        }else{
          this.totUnGlob=true;
        }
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
        let preco = parseFloat(this.formf.precioc.value);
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
            
            if(this.dvrebaja){
              this.dslinea = 'Si';
              vdesc=parseFloat(this.formf.fcvta_descuento.value);
              
              this.totreb = (parseFloat(this.formf.rebaja.value) + this.rebModal) * cantpr;
              let nwdesc = vdesc + this.totreb;
              this.formf.fcvta_descuento.setValue(nwdesc.toFixed(2));
            }else{
              if(this.rebModal > 0){
                this.dslinea='Si';
                vdesc=parseFloat(this.formf.fcvta_descuento.value);
              
                this.totreb = (parseFloat(this.formf.rebaja.value) + this.rebModal) * cantpr;
                let nwdesc = vdesc + this.totreb;
                this.formf.fcvta_descuento.setValue(nwdesc.toFixed(2));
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
                this.arrProducts.push({id: infoPro.id, codigo: infoPro.codigo, nombre: infoPro.producto, cantidad: cantpr, preciovta: precvta, precio: prec, precioc:preco, pcdescln: vdesc, vdescln: vdslinea, importe:vimporte.toFixed(4), idalm:idalmc, almacen:nalmacen, entrega:ventrega, iduni:infoPro.iduni, idunis:idunis, multip:multip});
              }else{
                this.arrProductsc.push({id: infoPro.id, codigo: infoPro.codigo, nombre: infoPro.producto, cantidad: cantpr, preciovta: precvta, precio: prec, precioc:preco, pcdescln: vdesc, vdescln: vdslinea, importe:vimporte.toFixed(4), idalm:idalmc, almacen:nalmacen, entrega:ventrega, iduni:infoPro.iduni, idunis:idunis, multip:multip});
              }
              if(this.postform == 'Edit'){
                this.modetalle=true; this.dvbutton=true;
              }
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
              this.productMulti=false;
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
          
          this.formf.fcvta_subtotal.setValue(this.vsub.toFixed(4))
          this.formf.fcvta_isv.setValue(this.visv.toFixed(4))
          this.formf.fcvta_total.setValue(this.vtot.toFixed(4))

          this.arrProducts.splice(idx, 1);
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
      /**Validar si el cliente seleccionado tiene registrada su identidad */
      let datacl = this.selectCl.find(({ id }) => id === idcli);
      let vident = datacl.iden;
      let stside=0;
      if(vident.length < 13 || vident < 0 || vident === '' || vident === null){
        stside=0;
      }else{
        stside=1;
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
      this.arrProductsc.map((prod)=>{
        let nompro = prod.codigo + '-> ' + prod.nombre;
        let cant = parseFloat(prod.cantidad);
        let stock = parseFloat(prod.stockds);

        if(cant > stock){
          this.stockProducto = nompro;
          this.dvstockProd=true;
          this.tbstockds=stock;
          this.cantCotiza=cant;
          validStock = 'No';
          return;
        }else{
          this.dvstockProd=false;
          this.tbstockds=0;
          this.cantCotiza=0;
          validStock = 'Si';
        }
      }); 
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

      this.arrProducts.map((fprod)=>{
        let iduni = fprod.iduni; //--Unidad base
        let idunis = fprod.idunis; //--Unidad seleccionada
        let cantp = fprod.cantidad;
        let vmulti = fprod.multip;
        if(vmulti == 'Si'){
          /*console.log('fprod: ' + JSON.stringify(fprod))
          console.log('base: ' + iduni)
          console.log('seleccionada: ' + idunis)*/
          if(idunis<=0){
            idunis = iduni
          }
          var lineaunip = this.arrDetPrecProducts.find(({ id }) => id === idunis);
          //console.log('lineaunip: ' + JSON.stringify(lineaunip))
          var totunip = parseInt(lineaunip.totuni);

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
                    console.log('resp edit: ' + JSON.stringify(response))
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
}
