import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { AdvancedService } from './advanced.service';
import { AlmacenService } from '../../core/services/pos-services/almacen.service';
import { SucursalService } from 'src/app/core/services/pos-services/sucursal.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { Almacen } from '../../core/models/pos.models/almacen';

@Component({
  selector: 'app-almacenes',
  templateUrl: './almacenes.component.html',
  styleUrls: ['./almacenes.component.scss'],
  providers: [UserService, AlmacenService, AdvancedService, DecimalPipe, SucursalService]
})
export class AlmacenesComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  almacenFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number; postform:string='New'; txsubmit:string;

  // bread crumb items 
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean;
  // Table data
  almacenData: Almacen[];
  tableData: Almacen[];
  hideme: boolean[] = [];
  tables$: Observable<Almacen[]>;
  total$: Observable<number>;
  userPerm=[];
  selectTd=[];

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _almacenService: AlmacenService,
    private _sucursalService:SucursalService,
    private _router: Router,
    public service: AdvancedService 
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual --//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 7);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getAlmacenes();
        this.getTiendas();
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
    this.postform='New'; this.txsubmit='Registrar almacén'; 
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'Almacenes', active: true }];
    
    this.almacenFrGr = this.formBuilder.group({
      fcal_id: [1],
      fcal_nombre: ['', [Validators.required]],
      fcal_estado: ['Habilitado'],
      fcsu_id: ['', [Validators.required]],
      fcus_id: ['']
    });
    this.submit = false;
  }

  get form() {
    return this.almacenFrGr.controls;
  }

  /** Listar todos los almacenes de la sucursal */
  getAlmacenes(){
    this._almacenService.getAlmacenes().subscribe(
      response => {
        if(response.status == 'Success'){
          this.almacenData = response.almacen;
          this.tableData = this.almacenData;
          for (let i = 0; i <= this.tableData.length; i++) {
            this.hideme.push(true);
          }
          this.service.editAlmacen$ = this.almacenData;
          this.tables$ = this.service.tables$;
          this.total$ = this.service.total$;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Listar todas las tiendas/sucursales de la compañia */
  getTiendas(){
    this._sucursalService.getSucursalsl().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectTd = response.sucursal;
        }
      },
      error => {
        console.log(error);
      });
  } 
  /** Registrar/Actualizar almacenes */
  SubmitAlmacen(){
    this.submit = true;
    if (this.almacenFrGr.invalid) {
      return;
    } else {
      this.almacenFrGr.controls.fcus_id.setValue(this.idlogusr)
      //--Text alert
      let vtitle='', btnconf='';
      if(this.postform == 'New'){
        vtitle = 'Se procederá al registro del almacén'
        btnconf = 'Si, Registrar almacén!' 
      }else{
        vtitle = 'Se procederá a la actualización del almacén'
        btnconf = 'Si, Actualizar almacén!' 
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
              this._almacenService.register(this.token, this.almacenFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Guardado!',
                      'El almacén se creó correctamente.!',
                      'success'
                    );
                  }
                  this.getAlmacenes();
                  this.ngOnInit();
                },
                error => {
                  console.log(error);
                  this.ngOnInit();
              });
            }else{
              //--Enviar post con la información actualizada del almacén
              this._almacenService.update(this.token, this.almacenFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Actualizado!',
                      'La información del almacén se actualizó correctamente.!',
                      'success'
                    );
                  }
                  this.getAlmacenes();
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

  /** Actualizar información de almacén */
  editAlmacen(almc, idx){
    this.postform='Edit'; 
    this.txsubmit = 'Actualizar almacén';

    this.almacenFrGr.controls.fcal_id.setValue(almc.fcal_id)
    this.almacenFrGr.controls.fcal_nombre.setValue(almc.fcal_nombre)
    this.almacenFrGr.controls.fcal_estado.setValue(almc.fcal_estado)
    this.almacenFrGr.controls.fcsu_id.setValue(almc.fcsu_id)
    this.almacenFrGr.controls.fcus_id.setValue(almc.fcus_id)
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