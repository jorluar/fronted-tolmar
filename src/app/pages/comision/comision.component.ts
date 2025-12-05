import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { AdvancedService } from './advanced.service';
import { AdvancedServicer } from './advancedr.service';
import { ComisionService } from '../../core/services/pos-services/comision.service';
import { RptComision } from '../../core/models/pos.models/rptcomi';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { EmpleadoService } from '../../core/services/pos-services/empleado.service'; 
import { ProductoService } from '../../core/services/pos-services/producto.service';
import { Comision } from '../../core/models/pos.models/comision';
import { ExcelService } from '../../core/services/pos-services/excel.service';

@Component({
  selector: 'app-comision',
  templateUrl: './comision.component.html',
  styleUrls: ['./comision.component.scss'],
  providers: [UserService, ComisionService, EmpleadoService, ProductoService, AdvancedService, AdvancedServicer, DecimalPipe]
})
export class ComisionComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  @ViewChildren(AdvancedSortableDirective) headersr: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  comisionFrGr: FormGroup;
  prcomisionFrGr: FormGroup;
  rptcomisionFrGr: FormGroup;
  totcomisionFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number; postform:string='New'; txsubmit:string; empexist:boolean; prodex:boolean; femployee:boolean;
  vemply:boolean; vproduct:boolean; fproduct:boolean; rptable:boolean; totvta:any; totcomi:any;

  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean; submitr:boolean;
  // Table data
  comisionData: Comision[];
  tableData: Comision[];
  hideme: boolean[] = [];
  tables$: Observable<Comision[]>;
  total$: Observable<number>;
  //---
  comisionDatar: RptComision[];
  tableDatar: RptComision[];
  hidemer: boolean[] = [];
  tablesr$: Observable<RptComision[]>;
  totalr$: Observable<number>;

  userPerm=[];
  selectEmp=[];
  selectProd=[];
  selectProdex=[];
  
  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _comisionService: ComisionService,
    private _empleadoService: EmpleadoService,
    private _productoService: ProductoService,
    private _router: Router,
    public service: AdvancedService,
    public servic: AdvancedServicer,
    private excelService: ExcelService 
  ) { this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual --//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 49);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getComisiones();
        this.getEmpleados();
        this.getProductos();
        this.getComisionespro();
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
    this.postform='New'; this.txsubmit='Registrar comisión'; 
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'Comisiones', active: true }];
     
    let vfechai = this.formatoFecha('i');
    let vfechaf = this.formatoFecha('f');

    this.comisionFrGr = this.formBuilder.group({
      fcec_id: [1],
      fcec_porcentaje: ['', [Validators.required]],
      fcec_estado: ['Habilitado'],
      fcem_id: ['', [Validators.required]],
      fcus_id: ['']
    });
    this.prcomisionFrGr = this.formBuilder.group({
      fcpx_id: [1],
      fcpr_id: ['', [Validators.required]]
    });
    this.rptcomisionFrGr = this.formBuilder.group({
      filtro: ['all'],
      filtrop: ['allp'],
      fcem_id: [0],
      fcpr_id: [0],
      finicio: [vfechai, [Validators.required]],
      ffinal: [vfechaf, [Validators.required]]
    });
    this.totcomisionFrGr = this.formBuilder.group({
      totalv: [0],
      totalc: [0]
    });

    this.submit = false; this.submitr = false; this.empexist=false; this.prodex=false; this.femployee=false; this.vemply=false;
    this.vproduct=false; this.fproduct=false; this.rptable=false;
  }
  
  get form() {
    return this.comisionFrGr.controls;
  }
  get formp() {
    return this.prcomisionFrGr.controls;
  }
  get formr() {
    return this.rptcomisionFrGr.controls;
  }
  get formt() {
    return this.totcomisionFrGr.controls;
  }

  /** Listar todas asignaciones de comisiones a empleados */
  getComisiones(){
    this._comisionService.getComisiones().subscribe(
      response => {
        if(response.status == 'Success'){
          this.comisionData = response.comision;
          //console.log('comision: ' + JSON.stringify(this.comisionData))
          this.tableData = this.comisionData;
          for (let i = 0; i <= this.tableData.length; i++) {
            this.hideme.push(true);
          }
          this.service.editComision$ = this.comisionData;
          this.tables$ = this.service.tables$;
          this.total$ = this.service.total$;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Listar todos los empleados activos */
  getEmpleados(){
    this._empleadoService.getEmpleadosl().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectEmp = response.employees;
        }
      },
      error => {
        console.log(error);
      });
  } 
  /** Listar todos los productos activos para select */
  getProductos(){
    this._productoService.getProductosl().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectProd = response.product;
        }
      },
      error => {
        console.log(error);
      });
  } 
  /** Listar todos los productos excluidos de comisiones de venta */
  getComisionespro(){
    this._comisionService.getProComisiones().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectProdex = response.product;
        }
      },
      error => {
        console.log(error);
      });
  } 
  /**change empleado */
  chEmp(){
    this.empexist=false;
  }
  /**change filtro empleados*/
  chFiltro(){
    if(this.formr.filtro.value == 'all'){
      this.femployee=false;
      this.formr.fcem_id.setValue(0);
    }else{
      this.femployee=true;
    }
  }
  /**change filtro productos*/
  chFiltrop(){
    if(this.formr.filtrop.value == 'allp'){
      this.fproduct=false;
      this.formr.fcpr_id.setValue(0);
    }else{
      this.fproduct=true;
    }
  }
  /** Registrar/Actualizar comisión de venta */
  SubmitComision(){
    this.submit = true;
    if (this.comisionFrGr.invalid) {
      return;
    } else {
      this.comisionFrGr.controls.fcus_id.setValue(this.idlogusr)
      //--Text alert
      let vtitle='', btnconf='';
      if(this.postform == 'New'){
        vtitle = 'Se procederá al registro de la comisión'
        btnconf = 'Si, Registrar comisión!' 
      }else{
        vtitle = 'Se procederá a la actualización de la comisión'
        btnconf = 'Si, Actualizar comisión!' 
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
            if(this.postform == 'New'){
              //--Enviar post con la información ingresada del almacén
              this._comisionService.register(this.token, this.comisionFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    if(response.type == "Ok"){
                      this.empexist=false;
                      swalWithBootstrapButtons.fire(
                        'Guardado!',
                        'La comisión se registró correctamente.!',
                        'success'
                      );
                      this.getComisiones();
                      this.ngOnInit();
                    }else{
                      this.empexist=true;
                    }
                  }
                },
                error => {
                  console.log(error);
                  this.ngOnInit();
              });
            }else{
              //--Enviar post con la información actualizada del almacén
              this._comisionService.update(this.token, this.comisionFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Actualizado!',
                      'La información de la comisión se actualizó correctamente.!',
                      'success'
                    );
                  }
                  this.getComisiones();
                  this.ngOnInit();
                },
                error => {
                  console.log(error);
                  this.ngOnInit();
              });
            }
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

  /** Registrar producto que no aplica a comisión de venta */
  SubmitProComision(){
    this.submit = true;
    if (this.prcomisionFrGr.invalid) {
      return;
    } else {
      //--Text alert
      let dtitle = 'Se procederá a excluir el producto de comisiones de venta'
      let dbtnconf = 'Si, Continuar!' 
  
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
          title: dtitle,
          text: '¿Desea continuar?',
          icon: 'warning',
          confirmButtonText: dbtnconf,
          cancelButtonText: 'No, cancelar proceso!',
          showCancelButton: true
        })
        .then(result => {
          if (result.value) {
              //--Enviar post con la información ingresada del almacén
              this._comisionService.registerpro(this.token, this.prcomisionFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    if(response.type == 'Ok'){
                      this.prodex=false;
                      swalWithBootstrapButtons.fire(
                        'Guardado!',
                        'El Producto ya no aplicará para el cálculo de comisiones!',
                        'success'
                      );
                      this.getComisionespro();
                      this.ngOnInit();
                    }else{
                      this.prodex=true;
                    }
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
  }

  /** Consultar comisiones de empleados */
  Submitrpt(){
    let idemp = this.formr.fcem_id.value;
    let idpro = this.formr.fcpr_id.value;
    this.vemply=false; this.vproduct=false;
    
    if (this.rptcomisionFrGr.invalid) {
      return;
    }else if(this.formr.filtro.value == 'one' && idemp == '' || idemp == null){
      this.vemply=true; 
    }else if(this.formr.filtrop.value == 'onep' && idpro == '' || idpro == null){
      this.vproduct=true; 
    }else{
      //--Consultar ventas y calcular comision segun parámetros
      this._comisionService.rptComision(this.rptcomisionFrGr.value).subscribe(
        response => {
          if(response.status == 'Success'){
            if(response.type == 'Ok'){
              this.rptable=true;
              this.comisionDatar = response.comision;
              this.totvta=0; this.totcomi=0;
             
              let dataComi = response.comision;
              dataComi.map((reg)=>{
                this.totvta += parseFloat(reg.importe);
                this.totcomi += parseFloat(reg.t_comi);
              });
              
              this.formt.totalv.setValue(this.totvta.toFixed(2));
              this.formt.totalc.setValue(this.totcomi.toFixed(2));
              
              this.tableDatar = this.comisionDatar;
              for (let i = 0; i <= this.tableDatar.length; i++) {
                this.hidemer.push(true);
              }
              this.servic.editComision$ = this.comisionDatar;
              this.tablesr$ = this.servic.tables$;
              this.totalr$ = this.servic.total$;
              
            }else{
              this.comisionDatar = [];
              this.rptable=false;
            }
          }
        },
        error => {
          console.log(error);
        });
    }
  }
  /** Actualizar información de la comisión */
  editComision(com, idx){
    this.postform='Edit'; 
    this.txsubmit = 'Actualizar comisión';

    this.comisionFrGr.controls.fcec_id.setValue(com.fcec_id)
    this.comisionFrGr.controls.fcec_porcentaje.setValue(com.porcentaje)
    this.comisionFrGr.controls.fcec_estado.setValue(com.estado)
    this.comisionFrGr.controls.fcem_id.setValue(com.fcem_id)
  }

  /** Eliminar producto excluido */
  delComision(idreg){
    this.prodex=false;
    let dtitle = 'Se procederá a eliminar el producto excluido de comisiones'
    let dbtnconf = 'Si, Eliminar!' 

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
        title: dtitle,
        text: '¿Desea continuar?',
        icon: 'warning',
        confirmButtonText: dbtnconf,
        cancelButtonText: 'No, cancelar proceso!',
        showCancelButton: true
      })
      .then(result => {
        if (result.value) {
          this._comisionService.delComisionpro(idreg).subscribe(
            response => {
              if(response.status == 'Success'){
                swalWithBootstrapButtons.fire(
                  'Eliminado!',
                  'El producto excluido ahora puede comisionar con ventas.!',
                  'success'
                );
                this.getComisionespro();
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

  exportToExcel(): void {
    this.excelService.generateExcel(this.tableDatar, 'Reporte_Comisiones_Venta');
  } 

  onSortr({ column, direction }: SortEvent) {
    // resetting other headers
    this.headersr.forEach(header => {
      if (header.sortable !== column) {
        header.direction = '';
      }
    });
    this.servic.sortColumn = column;
    this.servic.sortDirection = direction;
  }

  changeValue(i) {
    this.hideme[i] = !this.hideme[i];
  }
  formatoFecha(rfecha) {
    let fecha = new Date();
    let yy = fecha.getFullYear();
    let mm = fecha.getMonth() + 1;
    let dd = 1;

    if(rfecha == 'f'){
      dd = fecha.getDate();
    }

    let vd = dd < 10 ? '0'+dd : dd;
    let vm = mm < 10 ? '0'+mm : mm;
    
    let cfecha = yy +'-'+vm+'-'+vd;

    return cfecha
  }
}