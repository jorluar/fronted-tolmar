import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { ProductoService } from '../../core/services/pos-services/producto.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { CompraService } from 'src/app/core/services/pos-services/compra.service';
import { OrdenCompraService } from '../../core/services/pos-services/orden-compra.service';
import { AdvancedService } from './advanced.service';
import { AdvancedtService } from './advancedt.service';
import { AdvancedServiceDt } from '../orden-compra/advancedet.service';
import { AdvancedServiceOc} from '../orden-compra/advanced.service';
import { AlmacenService } from 'src/app/core/services/pos-services/almacen.service';
import { OrdenCompra } from '../../core/models/pos.models/orden-compra';
import { Compra } from '../../core/models/pos.models/compra';
import { DetOrdenCompra } from '../../core/models/pos.models/det-orden-compra';
import { DetRegCompra } from 'src/app/core/models/pos.models/det-reg-compra';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ExcelService } from '../../core/services/pos-services/excel.service';

@Component({
  selector: 'app-registro-compra',
  templateUrl: './registro-compra.component.html',
  styleUrls: ['./registro-compra.component.scss'],
  providers: [UserService, ProductoService, CompraService, OrdenCompraService, AlmacenService, AdvancedService, AdvancedtService, AdvancedServiceOc, AdvancedServiceDt, DecimalPipe]
})
export class RegistroCompraComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  @ViewChildren(AdvancedSortableDirective) headersoc: QueryList<AdvancedSortableDirective>;
  @ViewChildren(AdvancedSortableDirective) headersdt: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  compraFrGr: FormGroup;
  DetordenCpraFrGr: FormGroup;
  DetcompraFrGr: FormGroup;
  detOctbFrGr: FormGroup;
  detCptbFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number; postform:string='New'; vsub:number; visv:number; vtot:any; vorden:string; vcompra:string; vimporte:number; vcantv:boolean; vcantm:boolean;
  vprecv:boolean; vprecm:boolean; nproducto:string; vprev:boolean; vprem:boolean; calmargen:any; nwsubtot:any; idsucursal:number;
  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean; emptytb:boolean; dvbutton:boolean; dvCreaCp:boolean; modetalle:boolean; dvEdCp:boolean; totalf:number; indxOc:number;
  dtot:any; tpcontado:boolean; valmacen:boolean; nwnomAl:string; mgempty:boolean; mgrango:boolean; idorden:number; idcompra:number;
  // Table data compras
  cpraData: Compra[];
  tableData: Compra[];
  hideme: boolean[] = [];
  tables$: Observable<Compra[]>;
  total$: Observable<number>;

  // Table data ordenes
  ocpraData: OrdenCompra[];
  tableDataoc: OrdenCompra[];
  hidemeoc: boolean[] = [];
  tablesoc$: Observable<OrdenCompra[]>;
  totaloc$: Observable<number>;

  // Table detalle ordenes
  arrProductsDtoc: DetOrdenCompra[];
  tableDatadoc: DetOrdenCompra[];
  hidemedoc: boolean[] = [];
  tablesdoc$: Observable<DetOrdenCompra[]>;
  totaldoc$: Observable<number>;

  // Table detalle de compra
  arrProductsDtcp: DetRegCompra[];
  tableDatadcp: DetRegCompra[];
  hidemedcp: boolean[] = [];
  tablesdcp$: Observable<DetRegCompra[]>;
  totaldcp$: Observable<number>;

  userPerm=[]; selectPr=[]; arrProducts=[]; arrProductsoc=[]; arrOcProds=[]; arrCpras=[]; selectAlm=[]; arrShop=[]; arrOrdenes=[]; arrCompras=[];
  arrDetOrden=[]; arrDetCpra=[];

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _productoService: ProductoService,
    private _cpraService: CompraService,
    private _ordenCpraService: OrdenCompraService,
    private _router: Router,
    public service: AdvancedService,
    public servicet: AdvancedtService,
    public serviceoc: AdvancedServiceOc,
    public servicedt: AdvancedServiceDt,
    private _almacenService: AlmacenService,
    private excelService: ExcelService,
    private modalService: NgbModal
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    this.idsucursal = this.userLocStr.usr[0].sucursal;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 25);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getProductos();
        this.getCompras();
        this.getOrdenCpras();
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
    this.postform='New';
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'registro de compra', active: true }];
    
    this.compraFrGr = this.formBuilder.group({
      fccp_id: [1],
      fccp_subtotal: ['0'],
      fccp_isv: ['0'],
      fccp_total: ['0'],
      fccp_estado: ['Registrada'],
      fccp_tipo: ['Contado'],
      fccp_tipo_pago: ['Efectivo'],
      fcpv_id: [''],
      fcus_id: [''],
      fcoc_id: [''],
      detCompra: [],
      modetalle: ['0']
    });

    this.DetcompraFrGr = this.formBuilder.group({
      tbsubtotal: ['0'],
      tbisv: ['0'],
      tbtotal: ['0']
    });
    this.DetordenCpraFrGr = this.formBuilder.group({
      tbsubtotal: ['0'],
      tbisv: ['0'],
      tbtotal: ['0']
    });
    this.detOctbFrGr = this.formBuilder.group({
      dcantidad: ['0'],
      dprecio: ['0'],
      dpreciov: ['0'],
      dimporte: ['0'],
      fcal_id: [''],
      impuesto: [''],
      margen: [0]
    });
    this.detCptbFrGr = this.formBuilder.group({
      dcantidad: ['0'],
      dprecio: ['0'],
      dpreciov: ['0'],
      dimporte: ['0'],
      fcal_id: ['']
    });
    this.submit = false; this.emptytb=false; this.modetalle=false; this.dvCreaCp=false; this.dvEdCp=false; this.arrDetOrden=[]; this.arrDetCpra=[];
    this.dvbutton=false; this.vsub=0; this.visv=0; this.vtot=0; this.vimporte=0; this.totalf=0; this.indxOc=0;
    this.arrProducts=[]; this.arrProductsoc=[]; this.arrOcProds=[]; this.arrCpras=[]; this.arrProductsDtoc=[];
    this.vcantv=false; this.vcantm=false; this.vprecv=false; this.vprecm=false; this.dtot=0; this.tpcontado=true; this.arrCompras=[];
    this.valmacen=false; this.mgempty=false; this.mgrango=false; this.vprev=false; this.vprem=false; this.arrShop=[]; this.arrOrdenes=[];
  }

  get form() {
    return this.compraFrGr.controls;
  }

  /** Listar todos los productos activos para select */
  expShop(idcp){
    this._cpraService.getCompradcp(idcp).subscribe(
      response => {
        if(response.status == 'Success'){
          this.arrShop = response.shop;
          this.expExShop(idcp);
        }
      },
      error => {
        console.log(error);
      });
  } 

  /** Reporte de ordenes de compra - Exportar a excel */
  expExOrden(): void {
    this.excelService.generateExcel(this.arrOrdenes, 'Reporte_de_Ordenes_Compra');
  }

  /** Reporte de registro de compra - Exportar a excel */
  expExCompra(): void {
    this.excelService.generateExcel(this.arrCompras, 'Reporte_de_Registro_Compra');
  }

  /** Reporte de Compras - Exportar a excel */
  expExShop(idc): void {
    this.excelService.generateExcel(this.arrShop, 'Reporte_Compra_No: '+idc);
  }

  /** Reporte detallado de orden de compra - Exportar a excel */
  rptDetOrden(): void {
    this.excelService.generateExcel(this.arrDetOrden, 'Reporte_Orden_No: '+ this.idorden);
  }

  /** Reporte detallado de compra - Exportar a excel */
  rptDetCompra(): void {
    this.excelService.generateExcel(this.arrDetCpra, 'Reporte_Compra_No: '+ this.idcompra);
  }

  /** Modal detalle de una orden de compra */
  viewDetOcModal(largeDataModal: any) {
    this.modalService.open(largeDataModal, { size: 'xl', centered: true });
  }

  /** Modal detalle de un registro de compra */
  viewDetCpModal(largeDataModalcp: any) {
    this.modalService.open(largeDataModalcp, { size: 'xl', centered: true });
  }

  editDetOcModal(smallDataModal: any) {
    this.modalService.open(smallDataModal, { size: 'xl', centered: true });
  }

  /** Listar todos los productos activos para select */
  getProductos(){
    this._productoService.getProductosl().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectPr = response.product;
        }
      },
      error => {
        console.log(error);
      });
  } 

  /** Listar todos los productos activos para select */
  getDetOrdenId(id){
    this._ordenCpraService.getOrdenId(id).subscribe(
      response => {
        if(response.status == 'Success'){
          this.arrDetOrden = response.ocpra;
        }
      },
      error => {
        console.log(error);
      });
  } 
  
  /** Listar todas las compras */
  getCompras(){
    this._cpraService.getCompras(this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          //console.log('data: ' + JSON.stringify(response))
          this.cpraData = response.shop;
          this.cpraData.map((rcpra)=>{
            let vfecha=this.formatoFecha(rcpra.fccp_fecha)
            this.arrCompras.push({ID:rcpra.fccp_id, FECHA:vfecha, PROVEEDOR:rcpra.proveedor, SUBTOTAL:rcpra.fccp_subtotal, ISV:rcpra.fccp_isv, TOTAL:rcpra.fccp_total, TIPO:rcpra.fccp_tipo});
          });
          this.tableData = this.cpraData;
          for (let i = 0; i <= this.tableData.length; i++) {
            this.hideme.push(true);
          }
          this.service.editCpra$ = this.cpraData;
          this.tables$ = this.service.tables$;
          this.total$ = this.service.total$;
        }
      },
      error => {
        console.log(error);
      });
  }

  /** Listar todas las ordenes de compras */
  getOrdenCpras(){
    this._ordenCpraService.getOrdenCompras(this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.ocpraData = response.ocpra;
            this.arrOrdenes=[];
            this.ocpraData.map((ocpra)=>{
              let vfecha=this.formatoFecha(ocpra.fcoc_fecha)
              this.arrOrdenes.push({ID: ocpra.fcoc_id, FECHA:vfecha, PROVEEDOR:ocpra.proveedor, SUBTOTAL:ocpra.fcoc_subtotal, ISV:ocpra.fcoc_isv, TOTAL:ocpra.fcoc_total, ESTADO:ocpra.fcoc_estado})
            });

            this.tableDataoc = this.ocpraData;
            for (let i = 0; i <= this.tableDataoc.length; i++) {
              this.hidemeoc.push(true);
            }
          }else{
            this.ocpraData = [];
          }
          this.serviceoc.editOcCpra$ = this.ocpraData;
          this.tablesoc$ = this.serviceoc.tables$;
          this.totaloc$ = this.serviceoc.total$;
        }
      },
      error => {
        console.log(error);
      });
  }

  //--Consultar detalle de orden de compra específica--
  getDetOrden(ido){
    this.arrProductsDtoc = [];
    this._ordenCpraService.getOrdenComprad(ido).subscribe(
      response => {
        if(response.status == 'Success'){
          this.arrProductsDtoc = response.ocpra;
          this.tableDatadoc = this.arrProductsDtoc;
          for (let i = 0; i <= this.tableDatadoc.length; i++) {
            this.hideme.push(true);
          }
          this.servicedt.editDtOcCpra$ = this.arrProductsDtoc;
          this.tablesdoc$ = this.servicedt.tables$;
          this.totaldoc$ = this.servicedt.total$;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** change margen utilidad para calcular precio de venta desde modal*/
  chmargen(){
    this.detOctbFrGr.controls.dpreciov.setValue(0);
    let vmarg = parseFloat(this.detOctbFrGr.controls.margen.value);
    let prec = parseFloat(this.detOctbFrGr.controls.dprecio.value);
    let calcutil = this.detOctbFrGr.controls.impuesto.value;
    this.mgrango=false; this.mgempty=false;
    //--validar porcentaje de margen de utilidad
    if(vmarg >= 0){
      if(vmarg <= 100){
        if(prec > 0){
          let mrg = 0, pvta = 0;
          let pct = 100 - vmarg;
          let vpct = pct / 100;
          if(calcutil == 'no'){
            mrg = (prec / vpct);
            pvta = mrg;
          }else {
            mrg = (prec * 1.15) / vpct;
            pvta = mrg;
          }
          this.detOctbFrGr.controls.dpreciov.setValue(pvta.toFixed(2));
        }
      }else{
        this.mgrango=true;
      }
    }else{
      this.mgempty=true;
    }
  }
  /** change select precio de venta de cotización de modal*/
  chPreciovt(){
    let vprec = this.detOctbFrGr.controls.dpreciov.value;

    if(vprec == 0){
      this.vprev = true; this.vprem = false;
    } else{
      this.vprev = false; this.vprem = true;
    }
  }
  /** Eliminar producto de la tabla de ordenes */
  delProduct(idx, rowp){   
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
            let gsub = parseFloat(this.compraFrGr.controls.fccp_subtotal.value) //--subtotal actual
            let rwsubt = parseFloat(rowp.importe); //--importe que se elimina
            let nwsubt = gsub - rwsubt; //--nuevo subtotal
            if(rowp.pisv == 'si'){
              let vrisv = rwsubt * 0.15;
              let gisv = parseFloat(this.compraFrGr.controls.fccp_isv.value) //--isv actual
              let nwisv = gisv - vrisv;
              this.compraFrGr.controls.fccp_isv.setValue(nwisv.toFixed(4))
            }
            let gfisv = parseFloat(this.compraFrGr.controls.fccp_isv.value) //--nuevo isv de la orden
            let nwtotal = nwsubt + gfisv;
            this.vtot = nwtotal;
            
            this.compraFrGr.controls.fccp_subtotal.setValue(nwsubt.toFixed(4))
            this.compraFrGr.controls.fccp_total.setValue(this.vtot.toFixed(4))
  
            this.arrProductsDtoc.splice(idx, 1); //--eliminar elemento de array de tabla
            if(this.arrProductsDtoc.length <= 0){
              this.dvbutton=false; this.emptytb=true;
            }else{
              this.dvbutton=true; this.emptytb=false;
            }

            this.tableDatadoc = this.arrProductsDtoc;
            for (let i = 0; i <= this.tableDatadoc.length; i++) {
              this.hideme.push(true);
            }
            this.servicedt.editDtOcCpra$ = this.arrProductsDtoc;
            this.tablesdoc$ = this.servicedt.tables$;
            this.totaldoc$ = this.servicedt.total$;
          } 
        });
    }
  /** cambio de tipo de compra */
  chtpCp(){
    let tpcp = this.compraFrGr.controls.fccp_tipo.value;
    if(tpcp == 'Contado'){
      this.tpcontado=true;
    }else{
      this.tpcontado=false;
    }
  }
  /** Registrar/Actualizar compra */
  SubmitCpra(){
    this.compraFrGr.controls.fcus_id.setValue(this.idlogusr)
    //console.log('compra: ' + JSON.stringify(this.compraFrGr.value))
    //--Text alert
    let vtitle='', btnconf='';
    if(this.postform == 'New'){
      vtitle = 'Se procederá al registro de la compra'
      btnconf = 'Si, Registrar compra!' 
    }else{
      vtitle = 'Se procederá a la actualización de la compra'
      btnconf = 'Si, Actualizar compra!' 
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
          //--Enviar post con la información ingresada de la compra-
          if(this.postform == 'New'){
            this.compraFrGr.controls.detCompra.setValue(this.arrProductsDtoc)
            //--Registrar compra
            this._cpraService.register(this.token, this.compraFrGr.value).subscribe(
              response => {
                if(response.status == 'Success'){
                  swalWithBootstrapButtons.fire(
                    'Guardado!',
                    'La compra se creó correctamente.!',
                    'success'
                  );
                }
                this.getOrdenCpras();
                this.getCompras();
                this.ngOnInit();
              },
              error => {
                console.log(error);
                this.ngOnInit();
            });
          }else{
            if(this.modetalle){
              this.compraFrGr.controls.modetalle.setValue('1')
            }
            this.compraFrGr.controls.detCompra.setValue(this.arrProductsDtcp)
            //--Actualizar compra
            this._cpraService.update(this.token, this.compraFrGr.value).subscribe(
              response => {
                if(response.status == 'Success'){
                  swalWithBootstrapButtons.fire(
                    'Actualizado!',
                    'La compra se actualizó correctamente.!',
                    'success'
                  );
                }
                this.getOrdenCpras();
                this.getCompras();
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

  /** Crear registro de compra a partir de orden de compra */
  creaCompra(dataoc){
    this.dvCreaCp=true; this.dvbutton=true;
    this.compraFrGr.controls.fcoc_id.setValue(dataoc.fcoc_id);
    this.compraFrGr.controls.fcpv_id.setValue(dataoc.fcpv_id);
    this.compraFrGr.controls.fccp_subtotal.setValue(dataoc.fcoc_subtotal);
    this.compraFrGr.controls.fccp_isv.setValue(dataoc.fcoc_isv);
    this.compraFrGr.controls.fccp_total.setValue(dataoc.fcoc_total);
    this.vtot = dataoc.fcoc_total;
    this.getDetOrden(dataoc.fcoc_id)
  }
  /** Mostrar detalle de productos en orden específica */
  detOrdenCpra(vord){
    this.vorden = vord.proveedor + ' - ' + vord.cfecha;
    this.DetordenCpraFrGr.controls.tbsubtotal.setValue(vord.subtb)
    this.DetordenCpraFrGr.controls.tbisv.setValue(vord.isvtb)
    this.DetordenCpraFrGr.controls.tbtotal.setValue(vord.tottb)
    this.idorden = parseInt(vord.fcoc_id);
    this.detOrden(this.idorden, 2);
    this.getDetOrdenId(this.idorden);
  }
  //--Consultar detalle de orden de compra específica--
  detOrden(ido, tp){
    this.arrProducts = [];
    this._ordenCpraService.getOrdenComprad(ido).subscribe(
      response => {
        if(response.status == 'Success'){
          if(tp == 1){
            this.arrProducts = response.ocpra;
          }else{
            this.arrOcProds = response.ocpra;
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Mostrar detalle de productos en una compra específica en modal */
  detCpra(dcpra){
    console.log('data: ' + JSON.stringify(dcpra))
    this.vcompra = dcpra.proveedor + ' - ' + dcpra.cfecha;
    this.DetcompraFrGr.controls.tbsubtotal.setValue(dcpra.csub)
    this.DetcompraFrGr.controls.tbisv.setValue(dcpra.cisv)
    this.DetcompraFrGr.controls.tbtotal.setValue(dcpra.ctot)
    this.idcompra = dcpra.fccp_id;
    this.detCompra(this.idcompra, 2);
    this.getDetCompraId(this.idcompra);
  }

  //--Consultar detalle de compra específica para modificarla--
  detCompra(idcp, tp){
    this.arrProducts = [];
    this._cpraService.getComprad(idcp).subscribe(
      response => {
        if(response.status == 'Success'){
          if(tp == 1){
            this.arrProductsDtcp = response.shop;
            this.tableDatadcp = this.arrProductsDtcp;
            for (let i = 0; i <= this.tableDatadcp.length; i++) {
              this.hideme.push(true);
            }
            this.servicet.editDtcpra$ = this.arrProductsDtcp;
            this.tablesdcp$ = this.servicet.tables$;
            this.totaldcp$ = this.servicet.total$;
          }else{
            this.arrCpras = response.shop;
          }
        }
      },
      error => {
        console.log(error);
      });
  }

  /** Listar todos los productos activos para select */
  getDetCompraId(id){
    this._cpraService.getCompraId(id).subscribe(
      response => {
        if(response.status == 'Success'){
          this.arrDetCpra = response.cpra;
        }
      },
      error => {
        console.log(error);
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
  onSortoc({ column, direction }: SortEvent) {
    // resetting other headers
    this.headersoc.forEach(header => {
      if (header.sortable !== column) {
        header.direction = '';
      }
    });
    this.serviceoc.sortColumn = column;
    this.serviceoc.sortDirection = direction;
  }
  onSortdt({ column, direction }: SortEvent) {
    // resetting other headers
    this.headersdt.forEach(header => {
      if (header.sortable !== column) {
        header.direction = '';
      }
    });
    this.servicedt.sortColumn = column;
    this.servicedt.sortDirection = direction;
  }

  changeValue(i) {
    this.hideme[i] = !this.hideme[i];
  }
  /** Abrir modal para editar detalle de una orden de compra y guardar index de tabla */
  edProdDetOc(idx, docp){
    this.getAlmacenes(docp.id)
    this.indxOc = idx; this.nproducto=docp.codigo+'-'+docp.nombre;
    this.detOctbFrGr.controls.dcantidad.setValue(docp.cantidad);
    this.detOctbFrGr.controls.dprecio.setValue(docp.precio);
    this.detOctbFrGr.controls.dpreciov.setValue(docp.preciov);
    this.detOctbFrGr.controls.dimporte.setValue(docp.importe);
    this.detOctbFrGr.controls.impuesto.setValue(docp.pisv);
    this.detOctbFrGr.controls.fcal_id.setValue(docp.idalm);

    if(docp.precio && docp.pisv && docp.preciov){
      this.calmargen = 0;
      if(docp.pisv == 'no'){
        this.calmargen = 100 - ((docp.precio/docp.preciov)*100);
      }else{
        this.calmargen = 100-(((docp.precio*1.15)/docp.preciov) * 100);
      }
      this.detOctbFrGr.controls.margen.setValue(this.calmargen.toFixed(2)); 
    }
    this.getAlmacenes(docp.id)
  }
  /** change select cantidad */
  chCant(){
    let vcant = parseFloat(this.detOctbFrGr.controls.dcantidad.value);
    let vprec = parseFloat(this.detOctbFrGr.controls.dprecio.value);
    
    if(vcant > 0){
      this.vcantv = false;
      this.vcantm = false;
      if(vprec > 0){
        let impt = vcant * vprec;
        this.detOctbFrGr.controls.dimporte.setValue(impt.toFixed(4));
      }
    }else if(vcant == 0){
      this.vcantv = true;
      this.vcantm = false;
    }else{
      this.vcantm = true;
      this.vcantv = false;
    }
  }
  /** change select precio */
  chPrecio(){
    let vprec = parseFloat(this.detOctbFrGr.controls.dprecio.value);
    let vcant = parseFloat(this.detOctbFrGr.controls.dcantidad.value);

    if(vprec > 0){
      this.vprecv = false; this.vprecm = false;
      if(vcant > 0){
        let impt = vcant * vprec;
        this.detOctbFrGr.controls.dimporte.setValue(impt.toFixed(4));
      }
    }else if(vprec == 0){
      this.vprecv = true;
      this.vprecm = false;
    }else{
      this.vprecm = true;
      this.vprecv = false;
    }
  }
  /** change select cantidad al modificar registro de compra en modal */
  chCantcp(){
    let vcant = parseFloat(this.detCptbFrGr.controls.dcantidad.value);
    let vprec = parseFloat(this.detCptbFrGr.controls.dprecio.value);
    
    if(vcant > 0){
      this.vcantv = false;
      this.vcantm = false;
      if(vprec > 0){
        let impt = vcant * vprec;
        this.detCptbFrGr.controls.dimporte.setValue(impt.toFixed(4));
      }
    }else if(vcant == 0){
      this.vcantv = true;
      this.vcantm = false;
    }else{
      this.vcantm = true;
      this.vcantv = false;
    }
  }
  /** change select precio al modificar registro de compra en modal*/
  chPreciocp(){
    let vprec = parseFloat(this.detCptbFrGr.controls.dprecio.value);
    let vcant = parseFloat(this.detCptbFrGr.controls.dcantidad.value);

    if(vprec > 0){
      this.vprecv = false; this.vprecm = false;
      if(vcant > 0){
        let impt = vcant * vprec;
        this.detCptbFrGr.controls.dimporte.setValue(impt.toFixed(4));
      }
    }else if(vprec == 0){
      this.vprecv = true;
      this.vprecm = false;
    }else{
      this.vprecm = true;
      this.vprecv = false;
    }
  }
  /** Modificar cantidad, precio e importe de una fila detalle de orden de compra */
  edTbProdOc(){
    if(!this.vcantv && !this.vcantm && !this.vprecv && !this.vprecm && !this.valmacen){
      let newc = parseFloat(this.detOctbFrGr.controls.dcantidad.value);
      let newp = parseFloat(this.detOctbFrGr.controls.dprecio.value);
      let newpv = parseFloat(this.detOctbFrGr.controls.dpreciov.value);
      let newi = parseFloat(this.detOctbFrGr.controls.dimporte.value);
      let newal = parseInt(this.detOctbFrGr.controls.fcal_id.value);
      let pisv = this.detOctbFrGr.controls.impuesto.value;
      let txisv='';
      if(pisv == 'si'){
        txisv='ISV';
      }else{
        txisv='Exento';
      }
      //--Actualizar celdas en la tabla--
      this.arrProductsDtoc[this.indxOc].cantidad=newc;
      this.arrProductsDtoc[this.indxOc].precio=newp;
      this.arrProductsDtoc[this.indxOc].preciov=newpv;
      this.arrProductsDtoc[this.indxOc].importe=newi;
      this.arrProductsDtoc[this.indxOc].idalm=newal;
      this.arrProductsDtoc[this.indxOc].pisv=pisv;
      this.arrProductsDtoc[this.indxOc].isv=txisv;

      let rwalm = this.selectAlm.find(({ id }) => id === newal);
      this.nwnomAl=rwalm.nombre; 

      this.arrProductsDtoc[this.indxOc].almacen=this.nwnomAl;

      this.tableDatadoc = this.arrProductsDtoc;
      for (let i = 0; i <= this.tableDatadoc.length; i++) {
        this.hideme.push(true);
      }
      this.servicedt.editDtOcCpra$ = this.arrProductsDtoc;
      this.tablesdoc$ = this.servicedt.tables$;
      this.totaldoc$ = this.servicedt.total$;

      let totsub=0, totisv=0, cisv=0, vlisv='';

      this.arrProductsDtoc.map((dtc)=>{
        let tsub = parseFloat(dtc.importe);
        totsub += tsub;
        vlisv=dtc.pisv;
        if(vlisv == 'si'){
          totisv += tsub;
        }
      });
      if(totisv > 0){
        cisv = totisv * 0.15;
      }
      this.nwsubtot =  totsub + cisv;
      let nwtot = parseFloat(this.nwsubtot)

      //------------------total global------------------- //
      this.compraFrGr.controls.fccp_subtotal.setValue(totsub.toFixed(4))
      this.compraFrGr.controls.fccp_isv.setValue(cisv.toFixed(4))
      this.compraFrGr.controls.fccp_total.setValue(nwtot.toFixed(4))

      Swal.fire({
        title: "¡Detalle de Compra modificado!",
        text: "¡El registro se actualizó correctamente!",
        icon: "success"
      });
    }
  }
  /** Modificar cantidad, precio e importe de una fila detalle de orden de compra */
  edTbProdCp(){
    if(!this.vcantv && !this.vcantm && !this.vprecv && !this.vprecm && !this.valmacen){
      let newc = parseFloat(this.detCptbFrGr.controls.dcantidad.value);
      let newp = parseFloat(this.detCptbFrGr.controls.dprecio.value);
      let newpv = parseFloat(this.detCptbFrGr.controls.dpreciov.value);
      let newi = parseFloat(this.detCptbFrGr.controls.dimporte.value);
      let newal = parseInt(this.detCptbFrGr.controls.fcal_id.value);
      this.arrProductsDtcp[this.indxOc].cantidad=newc;
      this.arrProductsDtcp[this.indxOc].precio=newp;
      this.arrProductsDtcp[this.indxOc].preciov=newpv;
      this.arrProductsDtcp[this.indxOc].importe=newi;
      this.arrProductsDtcp[this.indxOc].idalm=newal;
      let rwalm = this.selectAlm.find(({ id }) => id === newal);
      this.nwnomAl=rwalm.nombre; 

      this.arrProductsDtcp[this.indxOc].almacen=this.nwnomAl;

      this.tableDatadcp = this.arrProductsDtcp;
      for (let i = 0; i <= this.tableDatadcp.length; i++) {
        this.hideme.push(true);
      }
      this.servicet.editDtcpra$ = this.arrProductsDtcp;
      this.tablesdcp$ = this.servicet.tables$;
      this.totaldcp$ = this.servicet.total$;

      let dtotal = this.arrProductsDtcp.reduce((acumulador, actual) => acumulador + (+actual.importe), 0);
     
      let disv = dtotal * 0.15;
      let dsub = dtotal - disv;
      this.compraFrGr.controls.fccp_subtotal.setValue(dsub.toFixed(4))
      this.compraFrGr.controls.fccp_isv.setValue(disv.toFixed(4))
      this.compraFrGr.controls.fccp_total.setValue(dtotal.toFixed(4))
      Swal.fire({
        title: "¡Detalle de Compra modificado!",
        text: "¡El registro se actualizó correctamente!",
        icon: "success"
      });
    }
  }
  /** Consultar almacenes de un producto específico */
  getAlmacenes(idpro){
    this._almacenService.getAlmacenProdcp(idpro, this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectAlm = response.almacen;
          /*let cc=0;
          this.selectAlm.map((alm)=>{
            if(cc==0){
                this.ordenCpraFrGr.controls.fcal_id.setValue(alm.id)
              return;
            }
            cc+=1;
          });*/
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Cambio en almacén form principal */
  chAlmcen(){
    let idalmc = this.detOctbFrGr.controls.fcal_id.value;
    if(idalmc <=0 || !idalmc){
      this.valmacen=true;
    }else{
      this.valmacen=false;
    }
  }
  /** Cambio en almacén al modificar producto en modal */
  chAlmacen(){
    let idalmc = this.detCptbFrGr.controls.fcal_id.value;
    if(idalmc <=0 || !idalmc){
      this.valmacen=true;
    }else{
      this.valmacen=false;
    }
  }
  
  /** Eliminar producto de la tabla de registro de compra */
  delProductcp(idx, impt){ 
    this.vtot = this.compraFrGr.controls.fccp_total.value;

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
            this.modetalle=true; this.dvbutton=true;
          }
          this.vtot -= impt;
          let visvt = this.vtot * 0.15;
          this.visv = visvt;
          let vsubt = this.vtot - this.visv;
          this.vsub = vsubt;
          this.compraFrGr.controls.fccp_subtotal.setValue(this.vsub.toFixed(4))
          this.compraFrGr.controls.fccp_isv.setValue(this.visv.toFixed(4))
          this.compraFrGr.controls.fccp_total.setValue(this.vtot.toFixed(4))

          this.arrProductsDtcp.splice(idx, 1);
          if(this.arrProductsDtcp.length < 0){
            this.dvbutton=false;
          }else{
            this.dvbutton=true;
          }
        } 
      });
  }
  formatoFecha(vfecha) {
    let fecha = new Date(vfecha);
    
    let yy = fecha.getFullYear()
    let dd = fecha.getDate()
    let mm = fecha.getMonth() + 1

    let vd = dd < 10 ? '0'+dd : dd
    let vm = mm < 10 ? '0'+mm : mm
    
    let cfecha = vd +'-'+vm+'-'+yy 

    return cfecha
  }
}
