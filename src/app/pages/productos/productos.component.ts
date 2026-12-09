import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
//import { DomSanitizer } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { AdvancedService } from './advanced.service';
import { ProductoService } from '../../core/services/pos-services/producto.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { CategoriaService } from '../../core/services/pos-services/categoria.service';
import { UniMedService } from '../../core/services/pos-services/unimed.service';
import { AlmacenService } from '../../core/services/pos-services/almacen.service';
import { Producto } from '../../core/models/pos.models/producto';
import { ExcelService } from '../../core/services/pos-services/excel.service';
import { global } from 'src/app/core/services/pos-services/api.global';

@Component({
  selector: 'app-productos',
  templateUrl: './productos.component.html',
  styleUrls: ['./productos.component.scss'],
  providers: [UserService, ProductoService, CategoriaService, UniMedService, AdvancedService, DecimalPipe, AlmacenService]
})

export class ProductosComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  productoFrGr: FormGroup;
  pcdescFrGr: FormGroup;
  updateproFrGr: FormGroup;
  detPreciosFrGr: FormGroup;
  mdVtaFrGr: FormGroup;
  public userLocStr;
  public token;
  public urlgl: string;
  public urlimage: string;
  idlogusr: number; postform:string; txsubmit:string; textim:string; dtprecvac:boolean;

  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean; submitdp: boolean; rcategory: boolean; vAlmacen:boolean; submitp:boolean; vwcosto:boolean; usercp:boolean; dvrebaja:boolean; dvporct:boolean;
  vrebaja:boolean; vpctje:boolean; vvalor:boolean; txvvalor:any; chimage:boolean; chimagev:boolean; btnexcel:boolean; dvimagen:boolean;
  public archivos: any = []; vproducto:string; idsucursal:number; nsucursal:string; txnombrepro:string; dsunidad:string;
  public loading: boolean; tbPrecProd:boolean; prodex:boolean; btnPrec:boolean; dvuni:boolean; dvunisl:boolean;
  public imagefile; dsproducto:string; vprecorg:number; dvunisltb:boolean; dsunidadtp:string;
  // Table data
  productData: Producto[];
  tableData: Producto[];
  hideme: boolean[] = [];
  tables$: Observable<Producto[]>;
  total$: Observable<number>;
  userPerm=[]; selectCt=[]; selectUnmed=[];
  selectAlmacen=[]; selectAlmaceng=[]; selectAlmc=[];
  arrAlmacenes=[]; productRpt=[]; arrProducts=[]; arrDetPrecProducts=[]; selectUni=[];

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _productoService: ProductoService,
    private _categoryService: CategoriaService,
    private _unmedService: UniMedService,
    private _almacenService: AlmacenService,
    private _router: Router,
    public service: AdvancedService,
    private excelService: ExcelService,
    private modalService: NgbModal
  ) { 
    this.urlgl = global.url;
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    let perfp = this.userLocStr.usr[0].idpf;
    //this.idsucursal = this.userLocStr.usr[0].sucursal; 
    this.idsucursal=1;
    this.nsucursal = this.userLocStr.usr[0].nsucursal;
    
    /**validar perfil */
    if(perfp <= 5){
      this.vwcosto=true; this.usercp=true; this.btnexcel=true;
    }else{
      this.vwcosto=false; this.usercp=false;
    }

    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 18);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getProductos();
        this.getCategorias();
        this.getUniMed();
        this.getAlmacenes();
        //this.getPlantilla();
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
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'productos', active: true }];
    this.vAlmacen=false; this.arrDetPrecProducts=[];
    this.arrAlmacenes=[]; this.selectAlmc=[];
    this.arrAlmacenes.push({id: 1});
    let idap=0;
    if(this.idsucursal == 1){
      this.selectAlmc.push({id:1, nombre:"Tienda"});
      idap = 1;
    }else{
      this.selectAlmc.push({id:4, nombre:"CASA/CONCENTRADOS"});
      idap = 4;
    }

    this.productoFrGr = this.formBuilder.group({
      fcpr_id: [1],
      fcpr_codigo: ['', [Validators.required]],
      fcpr_nombre: ['', [Validators.required]],
      fcpr_descripcion: ['', [Validators.required]],
      fcpr_cant_min: ['', [Validators.required, Validators.min(1)]],
      fcpr_precio_costo: ['', [Validators.required, Validators.min(0)]],
      fcpr_precio_venta: ['', [Validators.required, Validators.min(0)]],
      fcpr_estado: ['Habilitado'],
      fcpa_almacen_principal: [idap, [Validators.required]],
      fcpr_margen:[0, [Validators.required, Validators.min(0), Validators.max(100)]],
      fcpr_pc_desc_linea: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
      fcpr_desc_linea: [0],
      fcca_id: ['', [Validators.required]],
      fcun_id: [1, [Validators.required]],
      fcus_id: [''],
      arrAlmacen: [],
      arrPrecios: [],
      edCheck: ['No'],
      fcpr_isv: ['si'],
      tipodsrb: ['N/A'],
      fcpr_pre_mayor:[0, [Validators.required, Validators.min(0)]],
      fcpr_cod_barra: [''],
      multiprec: ['No']
    });
    this.pcdescFrGr = this.formBuilder.group({
      valor: [0, [Validators.required, Validators.min(1)]],
      nwpct: [0]
    });
    this.updateproFrGr = this.formBuilder.group({
      fcpr_estado: ['Habilitado'],
      fcpr_id: [1],
      fcus_id:[1]
    });
    this.detPreciosFrGr = this.formBuilder.group({
      unidad: [4, [Validators.required]],
      valor: [0, [Validators.required, Validators.min(0)]],
      estado: ['Habilitado'],
      mayorista: ['No'],
      totuni:[1]
    });
    this.mdVtaFrGr = this.formBuilder.group({
      fcdp_id: [0],
      fcdp_valor: [1, [Validators.required, Validators.min(1)]],
      fcdp_estado: ['Habilitado'],
      fcdp_mayorista: ['No'],
      fcdp_totuni: [1, [Validators.required, Validators.min(1)]],
      fcun_id: [0]
    });
    this.submit = false; this.submitdp = false; this.submitp = false; this.rcategory=false; this.dvrebaja=false; this.dvporct=false; this.vrebaja=false; this.btnPrec=false; this.dvuni=false; this.selectUni=[]; this.dvunisl=false; this.dsunidadtp='';
    this.vpctje=false; this.vvalor=false; this.txvvalor=0; this.dvimagen=false; this.txnombrepro=''; this.tbPrecProd=false; this.prodex=false; this.postform='New'; this.txsubmit='Registrar producto'; this.dtprecvac=false; this.dvunisltb=false;
  }

  get form() {
    return this.productoFrGr.controls;
  }
  get formp() {
    return this.pcdescFrGr.controls;
  }
  get formup() {
    return this.updateproFrGr.controls;
  }
  get formdp() {
    return this.detPreciosFrGr.controls;
  }
  get formuptp() {
    return this.mdVtaFrGr.controls;
  }

  exportToExcel(): void {
    this.excelService.generateExcel(this.productRpt, 'Reporte_de_Productos');
  }

  /**Cargar imagen de producto*/
  imgProducto(idpro){
    this.urlimage = this.urlgl+"prod_showima/"+idpro;
    this.dvimagen=true;
  }
  //--Modal para calcular porcentaje de descuento a partir de un valor--
  pctajeModal(smDataModal: any) {
    let pvprod = this.form.fcpr_precio_venta.value;
    if(pvprod > 0){
      this.formp.valor.setValue(0)
      this.formp.nwpct.setValue(0)
      this.modalService.open(smDataModal, { size: 'lg', centered: true });
    }
  }
  //--Actualizar valores de tabla de precios
  updatePventatp(){
    if (this.mdVtaFrGr.invalid) {
      return;
    }else{
      let vtitle = 'Se procederá a actualizar tabla de precios';
      let btnconf = 'Si, Actualizar!';
      //console.log('update> ' + JSON.stringify(this.mdVtaFrGr.value))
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
            this._productoService.upTprecProd(this.mdVtaFrGr.value).subscribe(
              response => {
                if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                        'Actualizado!',
                        'Tabla de precios actualizada!',
                        'success'
                      );
                    this.resetFrmpv();
                }
              },
              error => {
                console.log(error);
            });
          } else if (
            /* Read more about handling dismissals below */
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
  //--Agregar detalle de precio a tabla de producto
  addPrectb(){
    let iduni = this.formdp.unidad.value; this.prodex=false;
    let vsts = this.formdp.estado.value;
    let vmayor = this.formdp.mayorista.value;
    let vunit = parseInt(this.formdp.totuni.value);
    let vapre = parseFloat(this.formdp.valor.value);
    this.submitdp=true;

    if (this.detPreciosFrGr.invalid) {
      return;
    }else{
      //--Consultar si unidad de medida no ha sido agregada aun
      let findUni = this.arrDetPrecProducts.find(({ id }) => id === iduni);
      
      if(findUni){
        this.arrDetPrecProducts.map((precp)=>{
          let vmay = precp.mayorista;
          let vstsp = precp.estado;
          if(vmay == vmayor && vstsp == vsts){
            this.prodex=true;
          }
        });
      }
      if(this.prodex==false){
        this.tbPrecProd=true;
        let dataUni = this.selectUnmed.find(({ id }) => id === iduni);
        this.arrDetPrecProducts = [...this.arrDetPrecProducts, {valor:vapre, unidad:dataUni.nombre, estado:vsts, mayorista:vmayor, totuni:vunit, id: iduni}];
        this.submitdp=false; this.btnPrec=true; this.dtprecvac=false; this.dvunisl=false;
      }
      this.formdp.unidad.setValue('');
      this.formdp.valor.setValue(0)
      this.formdp.estado.setValue('Habilitado');
      this.formdp.mayorista.setValue('No');
      this.formdp.totuni.setValue(1)
    }
  }
  //--Cambiar estado de detalle de precio
  chsts(idx, tp){
    if(tp == 1){
      this.arrDetPrecProducts[idx].estado = 'Deshabilitado';
    }else{
      this.arrDetPrecProducts[idx].estado = 'Habilitado';
    }
  }
  //--change unidad de medida
  chunidadm(){
    let vunids = this.formdp.unidad.value;
    if(vunids == 2 || vunids == 3 || vunids == 5){
      this.dvunisl=true;
      if(vunids == 2 ){
        this.dsunidad = "Caja";
      }else if(vunids == 3 ){
        this.dsunidad = "Bolsa";
      }else{
        this.dsunidad = "Libra";
      }
    }else{
      this.dvunisl=false; this.dsunidad='';
    }
  }
  //--Change multiprecios
  chMulti(mdPrecios){
    let vopc = this.form.multiprec.value; this.dvuni=false; this.selectUni=[]; 
   
    this.dtprecvac=false;
    if(vopc == "Si"){
      let vuni = this.form.fcun_id.value;
      if(vuni == 1 || vuni == 4 || vuni == 5 || vuni == 12){
        if(this.arrDetPrecProducts.length > 0){
          this.tbPrecProd=true;
        }else{
          this.tbPrecProd=false;
        }
        this.txnombrepro=this.form.fcpr_nombre.value;
        this.multiprec();
        //--abrir modal para detalle de precios de un producto
        this.modalService.open(mdPrecios, { size: 'lg', centered: true });
        this.formdp.unidad.setValue(4);
        this.formdp.valor.setValue(0);
        this.selectUni.push({id:1, nombre:'Unidad'}, {id:2, nombre:'Caja'}, {id:4, nombre:'Bolsa'}, {id:5, nombre:'Libra'},{id:10, nombre:'Pie'}, {id:12, nombre:'Rollo'});
        /*if(vuni == 1){
          this.selectUni.push({id:1, nombre:'Unidad'}, {id:2, nombre:'Caja'}, {id:4, nombre:'Bolsa'}, {id:5, nombre:'Libra'},{id:10, nombre:'Pie'}, {id:12, nombre:'Rollo'})
        }else if(vuni == 12){
          this.selectUni.push({id:10, nombre:'Pie'}, {id:12, nombre:'Rollo'})
        }else{
          this.selectUni.push({id:5, nombre:'Libra'}, {id:13, nombre:'Arroba'})
        }*/
      }else{
        this.dvuni=true; this.form.multiprec.setValue('No');
        this.arrDetPrecProducts=[];
      }
    }else{
      this.arrDetPrecProducts=[];
    }
  }
  //--Chance unidad de medida
  chUnid(){
    this.dvuni=false;
    this.form.multiprec.setValue('No')
  }
  //--Consultar tabla de precios de un producto
  multiprec(){
    //--Validar si es nuevo ingreso o se esta editando el producto
    if(this.postform=='Edit'){
      //--Consultar tabla de precios actual
      let idpro = parseInt(this.form.fcpr_id.value);

      if(idpro > 0){
        this._productoService.getTpProducto(idpro).subscribe(
        response => {
          if(response.status == 'Success'){
            this.arrDetPrecProducts = []; this.tbPrecProd=false; this.btnPrec=false;
            if(response.type == 'Ok'){
              this.arrDetPrecProducts = response.product;
              this.tbPrecProd=true; this.btnPrec=true;
            }
          }
        },
        error => {
          console.log(error);
        });
      }
    }
  }

  /** Abrir modal de inventario por almacén */
  mdDetAlmcPro(smDataModal: any){
    this.modalService.open(smDataModal, { size: 'lg', centered: true });
  }
  /**chance tipo descuento/rebaja */
  chtipods(){
    let tpds = this.form.tipodsrb.value;
    this.dvrebaja=false; this.dvporct=false;
    this.form.fcpr_desc_linea.setValue(0);
    this.form.fcpr_pc_desc_linea.setValue(0);
    if(tpds == 'Porcentaje'){
      this.dvrebaja = false; this.dvporct=true;
    }else if(tpds == 'Monto'){
      this.dvrebaja = true; this.dvporct=false;
    }else{
      this.dvrebaja=false; this.dvporct=false;
    }
  }
  /**chance valor %  en modal*/
  chValor(){
    let valDs = this.formp.valor.value; this.txvvalor=0;
    let pcvta = parseFloat(this.form.fcpr_precio_venta.value);

    if(valDs > 0 && valDs <= pcvta){
      let vpct = (valDs * 100) / pcvta;
      this.formp.nwpct.setValue(vpct.toFixed(2))
      this.vvalor=false;
    }else{
      this.formp.nwpct.setValue(0)
      this.formp.nwpct.setValue(0)
      this.vvalor=true;
      this.txvvalor=pcvta.toFixed(2)
    }
  }
  /**Establecer % a partir de un valor */
  SubmitPct(){
    this.submitp=true;
    if (this.pcdescFrGr.invalid) {
      return;
    }else if(this.vvalor){
      return;
    } else {
      this.vvalor=false;
      let nwvpc = parseFloat(this.formp.nwpct.value);
      this.form.fcpr_pc_desc_linea.setValue(nwvpc.toFixed(2));
      this.modalService.dismissAll();
    }
  }
  resetFrmpv(){
    this.mdVtaFrGr = this.formBuilder.group({
      fcdp_id: [0],
      fcdp_valor: [0, [Validators.required, Validators.min(0)]],
      fcdp_estado: ['Habilitado'],
      fcdp_mayorista: ['No'],
      fcdp_totuni: [0, [Validators.required, Validators.min(0)]]
    });
    this.modalService.dismissAll();
  }
  /** change margen utilidad para calcular precio de venta */
  chmargen(){
    let vmarg = parseFloat(this.form.fcpr_margen.value); //54
    let prec = parseFloat(this.form.fcpr_precio_costo.value);//12
    let calcutil = this.form.fcpr_isv.value;

    if(vmarg > 0 && vmarg <= 100 && prec > 0){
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
      
      this.form.fcpr_precio_venta.setValue(pvta.toFixed(2));
      this.chpventa();
    }else{
      this.form.fcpr_precio_venta.setValue(0);
    }
  }
  /** chance precio de venta */
  chpventa(){
    let pventa = parseFloat(this.form.fcpr_precio_venta.value);
    let prec = parseFloat(this.form.fcpr_precio_costo.value);

    if(pventa > 0 && prec > 0 && pventa >= prec){
      let calcutil = this.form.fcpr_isv.value;
      let vmarg=0, pdif=0;
      if(calcutil == 'no'){
        pdif = (prec/pventa) * 100;
      }else{
        pdif = (prec*1.15/pventa) * 100;
      }
      vmarg = 100 - pdif;
      this.form.fcpr_margen.setValue(vmarg.toFixed(2));
    }else{
      this.form.fcpr_margen.setValue(0);
    }
  }
  
  /** change al hacer clic en checkbox de almacenes */ 
  clcheck(vcheck, event){
    let idAmc = vcheck.id;
    if(this.postform == 'Edit'){
      this.form.edCheck.setValue('Si')
    }
    
    if(event.target.checked){
      this.vAlmacen=false;
      //--Buscar id de almacen checado en array de almacenes
      const resultado = this.arrAlmacenes.find((almacen) => almacen.id === idAmc);
      //--Verificar si id ya esta agregado
      if(!resultado){
        //--No ha sido agregado, se procede a agregar
        this.arrAlmacenes.push({id: idAmc})
        //--Establecer como principal
        let resAlmc = this.selectAlmacen.find((almc) => almc.id === idAmc);
        let idAlmc = resAlmc.id;
        let nomAlmc = resAlmc.nombre, arrv=0;
        if(this.selectAlmc.length <= 0){
          arrv=1;
        }
        this.selectAlmc = [...this.selectAlmc, {id: idAlmc, nombre: nomAlmc}];
        if(arrv == 1){
          this.form.fcpa_almacen_principal.setValue(idAlmc);
        }
      }
    }else{
      //--Buscar indice de almacen no checado en array de almacenes
      let idx=0, idxp=0;
      this.arrAlmacenes.map((almacen) => {
        let arrId = almacen.id;
        if(arrId === idAmc){
          this.arrAlmacenes.splice(idx, 1);
          return;
        }
        idx += 1;
      });
      //--Eliminar almacen de array de select principal
      let arrAlmc = [];
      arrAlmc = this.selectAlmc;
      arrAlmc.map((almacen) => {
        let arrId = almacen.id;
        if(arrId === idAmc){
          arrAlmc.splice(idxp, 1);
          return;
        }
        idxp += 1;
      });
      this.selectAlmc = [];
      if(arrAlmc.length <= 0){
        this.form.fcpa_almacen_principal.setValue('');
      }else{
        this.selectAlmc = [...arrAlmc];
        let nwid=0, idn=0;
        arrAlmc.map((almc) => {
          if(idn == 0){
            nwid = almc.id;
            return;
          }
          idn+=1;
        });
        this.form.fcpa_almacen_principal.setValue(nwid);
      }
    }
  }
  getPlantilla(){
    this._productoService.getPlantilla().subscribe(
      response => {
        if(response.status == 'Success'){
          console.log('plantilla: ')
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Listar todos los productos activos */  
  getProductos(){
    this._productoService.getProductos().subscribe(
      response => {
        if(response.status == 'Success'){
          this.productData = response.product;
          let dataProdtb =  response.product;
          //console.log('datapro: ' + JSON.stringify(dataProdtb))
          this.tableData = this.productData;
          for (let i = 0; i <= this.tableData.length; i++) {
            this.hideme.push(true);
          }
          this.service.editProduct$ = this.productData;
          this.tables$ = this.service.tables$;
          this.total$ = this.service.total$;
          this.productRpt=[];
          dataProdtb.map((prod)=>{
            this.productRpt.push({CODIGO:prod.fcpr_codigo, NOMBRE: prod.fcpr_nombre, DESCRIPCION:prod.fcpr_descripcion, PRECIO_COSTO:prod.fcpr_precio_costo, PRECIO_VENTA:prod.fcpr_precio_venta,
              STOCK:prod.fcpr_stock, ESTADO:prod.fcpr_estado, DESC_REBAJA:prod.fcpr_desc_linea, MARGEN_UTILIDAD:prod.fcpr_margen, ISV:prod.fcpr_isv, CATEGORIA:prod.categoria, UNIDAD:prod.unidad
            });
          });
        }
      },
      error => {
        console.log(error);
      });
  }

  /** Listar todas las categorías activas de producto */
  getCategorias(){
    this._categoryService.getCategoriasl().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectCt = response.category;
        }
      },
      error => {
        console.log(error);
      });
  } 

  /** Listar todas las unidades de medida de producto */
  getUniMed(){
    this._unmedService.getUniMedsl().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectUnmed = response.unimed;
        }
      },
      error => {
        console.log(error);
      });
  } 

  /** Listar todos los almacenes habilitados para select  */
  getAlmacenes(){
    this._almacenService.getAlmacenesl(this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectAlmacen = response.almacen;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Listar todos los almacenes habilitados para un producto específico */
  getAlmacenPro(id){
    this._almacenService.getAlmacenProd(id, this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectAlmc = response.almacen;
          this.form.fcpa_almacen_principal.setValue(id)
        }
      },
      error => {
        console.log(error);
      });
  }

  /** Crear codificación de producto */
  chCategory(){
    let idcat = this.form.fcca_id.value;
    if(idcat > 0){
      this._categoryService.getCategoria(idcat).subscribe(
        response => {
          if(response.status == 'Success'){
            if(response.type == 'Ok'){
              let codg = response.category[0].cod;
              this.form.fcpr_codigo.setValue(codg);
            }
          }
        },
        error => {
          console.log(error);
        });
    }
  }
  /** blur porcentaje */
  blpct(){
    let vpct = parseFloat(this.form.fcpr_pc_desc_linea.value)
    if(vpct > 0 ){
      this.vpctje=false;
    }
  }
  /** Consultar inventario por almacén de producto */
  getDetProAlm(idpro, codepro, nproducto){
    this.vproducto = codepro + ' - ' + nproducto;
    this._productoService.getDtInvProducto(idpro, this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.arrProducts = response.product;
          }
        }
      },
      error => {
        console.log(error);
      }); 
  }
  //--Modificar precio de la tabla de precios
  editbPrec(rowp, smDataModal:any){
    //console.log('rowp: ' + JSON.stringify(rowp))
    //console.log('id> ' + rowp.id)
    this.formuptp.fcdp_id.setValue(rowp.idtp);
    this.formuptp.fcdp_valor.setValue(rowp.valor);
    this.formuptp.fcdp_estado.setValue(rowp.estado);
    this.formuptp.fcdp_mayorista.setValue(rowp.mayorista);
    this.formuptp.fcdp_totuni.setValue(rowp.totuni);
    //this.formuptp.fcun_id.setValue(rowp.id);
    const dvunidad = rowp.id == 1 ? this.dvunisltb = false : this.dvunisltb = true;
    this.dsunidadtp = rowp.unidad;
    this.modalService.open(smDataModal, { size: 'lg', centered: true });
  }
  /** Registrar/Actualizar productos */
  SubmitProducto(){
    this.submit = true; this.vrebaja=false; this.vpctje=false;
    let vrebaja = parseFloat(this.form.fcpr_desc_linea.value);
    let vpctje = parseFloat(this.form.fcpr_pc_desc_linea.value);
    let vtipodsrb = this.form.tipodsrb.value;
    let vmulitp = this.form.multiprec.value;

    if (this.productoFrGr.invalid) {
      return;
    }else if(this.arrAlmacenes.length === 0){
      this.vAlmacen = true;
      return;
    }else if(vtipodsrb == 'Monto' && vrebaja <=0 || vrebaja==null){
      this.vrebaja=true;
      return;
    }else if(vtipodsrb == 'Porcentaje' && vpctje <=0 || vpctje==null){
      this.vpctje=true;
      return;
    }else if(vmulitp == "Si" && this.arrDetPrecProducts.length <=0){
      this.dtprecvac=true;
      return;
    }
    else {
      this.vAlmacen=false; this.vrebaja=false; this.vpctje=false; this.dtprecvac=false;
      if(vtipodsrb == 'Monto'){
        let pvta = parseFloat(this.form.fcpr_precio_venta.value)
        let vpct = (vrebaja*100)/pvta;
        this.form.fcpr_pc_desc_linea.setValue(vpct.toFixed(2))
      }
      if(vtipodsrb == 'Porcentaje'){
        let vpcdesc = parseFloat(this.form.fcpr_pc_desc_linea.value);
        //---Validar si se aplica un descuento al producto--//
        if(vpcdesc > 0){
          let pvta = parseFloat(this.form.fcpr_precio_venta.value);
          let vpc = vpcdesc/100;
          let vdsc = pvta * vpc;
          this.form.fcpr_desc_linea.setValue(vdsc.toFixed(2))
        }
      }
      this.form.fcus_id.setValue(this.idlogusr)
      this.form.arrAlmacen.setValue(this.arrAlmacenes)
      this.form.arrPrecios.setValue(this.arrDetPrecProducts)
      //console.log('arrPrec: ' + JSON.stringify(this.arrDetPrecProducts))
      //--Text alert
      let vtitle='', btnconf='';
      if(this.postform == 'New'){
        vtitle = 'Se procederá al registro del producto'
        btnconf = 'Si, Registrar producto!' 
      }else{
        vtitle = 'Se procederá a la actualización del producto'
        btnconf = 'Si, Actualizar producto!' 
      }
      //console.log('dataBackend: ' + JSON.stringify(this.productoFrGr.value))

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
            //console.log('dataBackend: ' + JSON.stringify(this.productoFrGr.value))
            //--Enviar post con la información ingresada de la producto
            //console.log('data: ' + JSON.stringify(this.productoFrGr.value))
            if(this.postform == 'New'){
            //--Registrar producto
              this._productoService.register(this.token, this.productoFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    if(response.type == 'Ok'){
                      let idnwprod = parseInt(response.product);
                      this.form.fcpr_id.setValue(idnwprod);
                      swalWithBootstrapButtons.fire(
                        'Guardado!',
                        'El producto se creó correctamente.!',
                        'success'
                      );
                    }else{
                      swalWithBootstrapButtons.fire(
                        'Ya existe!',
                        'El codigo del producto ya está registrado.!',
                        'warning'
                      );
                    }
                  }
                },
                error => {
                  console.log(error);
                  this.ngOnInit();
              });
            }else{
              //--Actualizar producto
              this._productoService.update(this.token, this.productoFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Actualizado!',
                      'La información del producto se actualizó correctamente.!',
                      'success'
                    );
                  }
                },
                error => {
                  console.log(error);
                  this.ngOnInit();
              });
            }
             if(this.archivos.length > 0){
                //--Verificar si se cargó imagen de producto
                this.subirArchivo();
              }else{
                console.log('imagen no se cargo')
              }
              this.getProductos();
              this.getAlmacenes();
              this.getAlmacenPro(1);
              this.ngOnInit();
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
  //--Actualizar estado de producto
  updateProd(edprod){
    let vsts = '', txtsts='', rsmj='';
    if(edprod.fcpr_estado == 'Habilitado'){
      vsts = 'Deshabilitado';
      txtsts='Se procederá a deshabilitar el producto.'
      rsmj='Sí, deshabilitar';
    }else{
      vsts = 'Habilitado';
      txtsts='Se procederá a habilitar el producto.'
      rsmj='Sí, habilitar';
    }
    this.formup.fcpr_estado.setValue(vsts);
    this.formup.fcpr_id.setValue(edprod.fcpr_id);
    this.formup.fcus_id.setValue(this.idlogusr);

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
        title: txtsts,
        text: '¿Desea continuar?',
        icon: 'warning',
        confirmButtonText: rsmj,
        cancelButtonText: 'No, cancelar proceso!',
        showCancelButton: true
      })
      .then(result => {
        if (result.value) {
          //console.log('data: ' + JSON.stringify(this.updateproFrGr.value))
          this._productoService.updatepro(this.token, this.updateproFrGr.value).subscribe(
            response => {
              if(response.status == 'Success'){
                swalWithBootstrapButtons.fire(
                  'Actualizado!',
                  'El estado del producto se actualizó correctamente.!',
                  'success'
                );
                this.getProductos();
                this.getAlmacenes();
                this.getAlmacenPro(1);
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
  }
  /** Actualizar información de producto */
  editProduct(prod){
    this.postform='Edit';  this.rcategory=true;  this.arrDetPrecProducts=[];
    this.getAlmacenes(); 
    this.arrAlmacenes=[];
    this.txsubmit = 'Actualizar producto'; this.vAlmacen=false;
    let tipods = prod.fcpr_tipodsrb;
    if(tipods == 'N/A'){
      this.dvrebaja=false; this.dvporct=false;
    }else if(tipods == 'Porcentaje'){
      this.dvrebaja=false; this.dvporct=true;
    }else{
      this.dvrebaja=true; this.dvporct=false;
    }
    let multip = prod.fcpr_multiprecio;
    
    this.imgProducto(prod.fcpr_id);
    this.form.fcpr_id.setValue(prod.fcpr_id)
    this.form.fcpr_codigo.setValue(prod.fcpr_codigo)
    this.form.fcpr_nombre.setValue(prod.fcpr_nombre)
    this.form.fcpr_descripcion.setValue(prod.fcpr_descripcion)
    this.form.fcpr_cant_min.setValue(prod.fcpr_cant_min)
    this.form.fcpr_precio_costo.setValue(prod.fcpr_precio_costo)
    this.form.fcpr_precio_venta.setValue(prod.fcpr_precio_venta)
    this.form.fcpr_estado.setValue(prod.fcpr_estado)
    this.form.fcpr_margen.setValue(prod.fcpr_margen)
    this.form.tipodsrb.setValue(tipods)
    this.form.fcpr_desc_linea.setValue(prod.fcpr_desc_linea)
    this.form.fcpr_pc_desc_linea.setValue(prod.fcpr_pc_desc_linea)
    this.form.fcpr_pre_mayor.setValue(prod.fcpr_pre_mayor)
    this.form.fcpr_cod_barra.setValue(prod.fcpr_cod_barra)
    this.form.multiprec.setValue(multip)
    this.form.fcun_id.setValue(prod.fcun_id)
    this.form.fcca_id.setValue(prod.fcca_id)
    this.textim = prod.fcpr_nombre;

    if(multip == 'Si'){
      //--Consultar tabla de precios del producto
      this.multiprec();
    }

    //--Checar almacenes registrados para el producto--//
    this._almacenService.getAlmacenProdt(prod.fcpr_id, this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectAlmaceng = response.almacen;
          this.selectAlmc=[];
          this.selectAlmaceng.map((alm) =>{
            let idalmsl = alm.id; //--id almacén asignado
            let almcprinc = alm.almp;
            //--Recorrer lista de almacenes registrados
            let idxc=0;
            this.selectAlmacen.map((almc) =>{
              let idalm = almc.id;
              let nomal = almc.nombre;
              if(idalmsl === idalm){
                if(almcprinc == 'Si'){
                  this.form.fcpa_almacen_principal.setValue(idalmsl)
                }
                this.selectAlmc=[...this.selectAlmc, {id: idalm, nombre: nomal}];
                this.selectAlmacen[idxc].inpcheck = 1;
                //--Buscar id de almacen checado en array de almacenes
                const resultado = this.arrAlmacenes.find((almacen) => almacen.id === idalmsl);
                if(!resultado){
                  //--No ha sido agregado, se procede a agregar
                  this.arrAlmacenes.push({id: idalmsl})
                }
              }
              idxc += 1;
            });
          });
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

  changeValue(i) {
    this.hideme[i] = !this.hideme[i];
  }
  capturarFile(event): any {
    const imgCapturada = event.target.files[0];
    console.log('img cap: ' + JSON.stringify(imgCapturada))
    this.imagefile=event.target.files[0];
    let extImage = imgCapturada.name.split('?')[0].split('.').pop();
    console.log('ext> ' + extImage)
    var allowedExtensions = /(jpg|jpeg|png|gif)$/i;

    //--Verificar si archivo subido es una imagen--//
    if(allowedExtensions.exec(extImage)){
      this.chimagev=false;
      if(imgCapturada){
        this.chimage=false;
        this.extraerBase64(imgCapturada).then((imagen: any) => {
          this.urlimage = imagen.base;
        });
       console.log('urli: ' + JSON.stringify(this.urlimage))
        this.archivos.push(imgCapturada);
         console.log('capturada: ' + JSON.stringify(imgCapturada))
      }else{
        this.chimage=true;
      }
    }else{
      this.chimagev=true;
    }
  }
  extraerBase64 = async ($event: any) => new Promise((resolve, reject) => {
    try {
      //const unsafeImg = window.URL.createObjectURL($event);
      //const image = this.sanitizer.bypassSecurityTrustUrl(unsafeImg);
      this.dvimagen=true;
      const reader = new FileReader();
      reader.readAsDataURL($event);
      reader.onload = () => {
        resolve({
          base: reader.result
        });
      };
      reader.onerror = error => {
        resolve({
          base: null
        });
      }; 

    } catch (e) {
      return null;
    }
  });
  //--Actualizar nombre de imagen en tabla de productos--//
  subirArchivo(): any {
    try {
      this.loading = true;
      const inputImage = new FormData();
      
      this.archivos.forEach(archivo => {
        inputImage.append('imagePerfil', archivo)
      });
      inputImage.append('_id', this.form.fcpr_id.value)
      inputImage.append('_ide', this.form.fcpr_codigo.value)
      
      //--Actualizar imagen de producto--//
      console.log('input: ' + JSON.stringify(inputImage))
      this._productoService.upImage(inputImage).subscribe(
        response => {
          if(response.status == 'Success'){
            /*Swal.fire({
              position: 'top-end',
              icon: 'success',
              title: '¡Se almacenó correctamente la imagen del producto!',
              showConfirmButton: false,
              timer: 1500
            });*/
            this.clearImage()
          }else{
            this.dvimagen=false;
          }
        },
        error => {
          console.log(error);
          this.ngOnInit();
        });
      
    } catch (e) {
      this.loading = false;
      console.log('ERROR', e);
    }
  }
  clearImage(): any {
    this.archivos = [];
  }
}
