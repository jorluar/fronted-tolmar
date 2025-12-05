import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { CategoriaService } from '../../core/services/pos-services/categoria.service';
import { AdvancedService } from './advanced.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { DivisionService } from '../../core/services/pos-services/division.service';
import { Categoria } from '../../core/models/pos.models/categoria';

@Component({
  selector: 'app-categorias',
  templateUrl: './categorias.component.html',
  styleUrls: ['./categorias.component.scss'],
  providers: [UserService, CategoriaService, AdvancedService, DecimalPipe, DivisionService]
})
export class CategoriasComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  categoriaFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number; postform:string='New'; txsubmit:string;

  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean;
  // Table data
  categoriaData: Categoria[];
  tableData: Categoria[];
  hideme: boolean[] = [];
  tables$: Observable<Categoria[]>;
  total$: Observable<number>;
  userPerm=[];
  selectDv=[];
  
  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _categoriaService: CategoriaService,
    private _divisionService: DivisionService,
    private _router: Router,
    public service: AdvancedService
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 17);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getCategorias();
        this.getDivisiones();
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
    this.postform='New'; this.txsubmit='Registrar categoría'; 
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'Categorías', active: true }];
    
    this.categoriaFrGr = this.formBuilder.group({
      fcca_id: [1],
      fcca_codigo: ['', [Validators.required]],
      fcca_nombre: ['', [Validators.required]],
      fcca_estado: ['Habilitado'],
      fcds_id: ['', [Validators.required]],
      fcus_id: ['']
    });
    this.submit = false;
  }

  get form() {
    return this.categoriaFrGr.controls;
  }

  /** Listar todas las categorias registradas */
  getCategorias(){
    this._categoriaService.getCategorias().subscribe(
      response => {
        if(response.status == 'Success'){
          this.categoriaData = response.category;
          this.tableData = this.categoriaData;
          for (let i = 0; i <= this.tableData.length; i++) {
            this.hideme.push(true);
          }
          this.service.editCategoria$ = this.categoriaData;
          this.tables$ = this.service.tables$;
          this.total$ = this.service.total$;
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
  /** Registrar/Actualizar categorias */
  SubmitCategoria(){
    this.submit = true;
    if (this.categoriaFrGr.invalid) {
      return;
    } else {
      this.categoriaFrGr.controls.fcus_id.setValue(this.idlogusr)
      //--Text alert
      let vtitle='', btnconf='';
      if(this.postform == 'New'){
        vtitle = 'Se procederá al registro de la categoría'
        btnconf = 'Si, Registrar categorías!' 
      }else{
        vtitle = 'Se procederá a la actualización de la categoría'
        btnconf = 'Si, Actualizar categorías!' 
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
              //--Enviar post con la información ingresada de la categorías
              this._categoriaService.register(this.token, this.categoriaFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Guardada!',
                      'La categoría se creó correctamente.!',
                      'success'
                    );
                  }
                  this.getCategorias();
                  this.ngOnInit();
                },
                error => {
                  console.log(error);
                  this.ngOnInit();
              });
            }else{
              //--Enviar post con la información actualizada de la categorías
              this._categoriaService.update(this.token, this.categoriaFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Actualizado!',
                      'La información de la categoría se actualizó correctamente.!',
                      'success'
                    );
                  }
                  this.getCategorias();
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

  /** Actualizar información de categorías */
  editCategoria(uni){
    this.postform='Edit'; 
    this.txsubmit = 'Actualizar categoría';

    this.categoriaFrGr.controls.fcca_id.setValue(uni.fcca_id)
    this.categoriaFrGr.controls.fcca_codigo.setValue(uni.fcca_codigo)
    this.categoriaFrGr.controls.fcca_nombre.setValue(uni.fcca_nombre)
    this.categoriaFrGr.controls.fcca_estado.setValue(uni.fcca_estado)
    this.categoriaFrGr.controls.fcds_id.setValue(uni.fcds_id)
    this.categoriaFrGr.controls.fcus_id.setValue(uni.fcus_id)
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