import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { AdvancedService } from './advanced.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { CategoriaService } from '../../core/services/pos-services/categoria.service';
import { ExcelService } from '../../core/services/pos-services/excel.service';
import { DivisionService } from '../../core/services/pos-services/division.service';
import { AlmacenService } from '../../core/services/pos-services/almacen.service';
import { ProductoService } from '../../core/services/pos-services/producto.service';
import { RptInventario } from '../../core/models/pos.models/rpt-inventario';

@Component({
  selector: 'app-rpt-inventory',
  templateUrl: './rpt-inventory.component.html',
  styleUrls: ['./rpt-inventory.component.scss'],
  providers: [UserService, CategoriaService, DivisionService, AlmacenService, ProductoService, AdvancedService, DecimalPipe]
})
export class RptInventoryComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  inventoryFrGr: FormGroup;

  public userLocStr;
  public token;
  idlogusr: number;

  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean; 
  // ****Table data****** //
  inventoryData: RptInventario[];
  tableData: RptInventario[];
  hideme: boolean[] = [];
  tables$: Observable<RptInventario[]>;
  total$: Observable<number>;
  userPerm=[]; selectDv=[]; selectCt=[]; selectAm=[]; selectpk=[];
  vdivision:boolean; dvdivision:boolean; vcateg:boolean; dvcateg:boolean; valmac:boolean; dvalmac:boolean; emptyInventory:boolean;
  tbInventory:boolean; dvproduct:boolean; vproduct:boolean; idsucursal:number;

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _categoriaService: CategoriaService,
    private _almacenService: AlmacenService,
    private _divisionService: DivisionService,
    private _productoService: ProductoService,
    private excelService: ExcelService,
    private _router: Router,
    public service: AdvancedService
  ) {
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 51);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.idsucursal = this.userLocStr.usr[0].sucursal;
        this.getDivisiones();
        this.getCategorias();
        this.getAlmacenes();
        this.getProductos();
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
    this.breadCrumbItems = [{ label: 'Reportes' }, { label: 'Reporte de inventario', active: true }];
    this.inventoryFrGr = this.formBuilder.group({
      division: ['All'],
      categoria: ['All'],
      producto: ['All'],
      almacen: ['All'],
      fcds_id: [1],
      fcca_id: [1],
      fcal_id: [1],
      fcpr_id: [1],
      idsuc: this.idsucursal
    });
    this.emptyInventory=false; this.vdivision=false; this.vcateg=false; this.valmac=false; this.dvdivision=false; this.dvcateg=false; this.vproduct=false;
    this.dvalmac=false; this.tbInventory=false; this.dvproduct=false; this.selectDv=[];this.selectCt=[];this.selectAm=[];this.selectpk=[];
  }

  get form() {
    return this.inventoryFrGr.controls;
  }

  /** Reporte de Inventario - Exportar a excel */
  expExInv(): void {
    this.excelService.generateExcel(this.inventoryData, 'Reporte_de_Inventario');
  }

  //--Change select divisió--
  chDivision(){
    let vdivi = this.form.division.value;
    if(vdivi == 'All'){
      this.dvdivision = false;
      this.form.fcds_id.setValue(0);
    }else {
      this.dvdivision = true;
    }
  }
  //--Change select categorías--
  chCategory(){
    let vcat = this.form.categoria.value;
    if(vcat == 'All'){
      this.dvcateg = false;
      this.form.fcca_id.setValue(0);
    }else {
      this.dvcateg = true;
    }
  }
  //--Change select almacen--
  chAlmacen(){
    let valmc = this.form.almacen.value;
    if(valmc == 'All'){
      this.dvalmac = false;
      this.form.fcal_id.setValue(0);
    }else {
      this.dvalmac = true;
    }
  }
  //--Change select producto--
  chProdc(){
    let vprod = this.form.producto.value;
    if(vprod == 'All'){
      this.dvproduct = false;
      this.form.fcpr_id.setValue(0);
    }else {
      this.dvproduct = true;
    }
  }
   /** Listar todos los productos que han tenido algun movimiento en sistema */
  getProductos(){
    this.selectpk = [];
    this._productoService.getProductokx().subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.selectpk = response.product;
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Listar todas las divisiones registradas */
  getDivisiones(){
    this._divisionService.getDivisionsl().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectDv = response.division;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Listar todas las categorías registradas */
  getCategorias(){
    this._categoriaService.getCategoriasl().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectCt = response.category;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Listar todos los almacenes registrados */
  getAlmacenes(){
    this._almacenService.getAlmacenesl(this.idsucursal).subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectAm = response.almacen;
        }
      },
      error => {
        console.log(error);
      });
  }
  //--Generar reporte de inventario con parámetros--
  rptInventory(){
    if(this.form.division.value == "Específico" && this.form.fcds_id.value == ''){
      this.vdivision=true;
      return;
    }else if(this.form.categoria.value == "Específico" && this.form.fcca_id.value == ''){
      this.vcateg=true;
      return;
    }else if(this.form.almacen.value == "Específico" && this.form.fcal_id.value == ''){
      this.valmac=true;
      return;
    }else if(this.form.producto.value == "Específico" && this.form.fcpr_id.value == ''){
      this.vproduct=true;
      return;
    }else{
      this.vdivision=false; this.vcateg=false; this.valmac=false; this.vproduct=false;
      this._productoService.getInvProd(this.inventoryFrGr.value).subscribe(
        response => {
          if(response.status == 'Success'){
            if(response.type == 'Ok'){
              this.tbInventory = true; this.emptyInventory=false;
              this.inventoryData = response.product;
              this.tableData = this.inventoryData;
              for (let i = 0; i <= this.tableData.length; i++) {
                this.hideme.push(true);
              }
              //console.log('inventory: ' + JSON.stringify(this.inventoryData))
              this.service.editRptInv$ = this.inventoryData;
              this.tables$ = this.service.tables$;
              this.total$ = this.service.total$;
            }else{
              this.tbInventory = false; this.emptyInventory=true;
            }
          }
        },
        error => {
          console.log(error);
      });
    }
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
  changeValue(i) {
    this.hideme[i] = !this.hideme[i];
  }
}
