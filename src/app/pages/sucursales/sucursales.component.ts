import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2'; 
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { AdvancedService } from './advanced.service';
import { SucursalService } from '../../core/services/pos-services/sucursal.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { Sucursal } from '../../core/models/pos.models/sucursal';

@Component({
  selector: 'app-sucursales',
  templateUrl: './sucursales.component.html',
  styleUrls: ['./sucursales.component.scss'],
  providers: [UserService, SucursalService, AdvancedService, DecimalPipe]
})
export class SucursalesComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  sucursalFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number; postform:string='New'; txsubmit:string;

  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean;
  // Table data
  sucursalData: Sucursal[];
  tableData: Sucursal[];
  hideme: boolean[] = [];
  tables$: Observable<Sucursal[]>;
  total$: Observable<number>;
  userPerm=[];
  
  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _sucursalService: SucursalService,
    private _router: Router,
    public service: AdvancedService
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 6);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getSucursales();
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
    this.postform='New'; this.txsubmit='Registrar sucursal'; 
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'Sucursales', active: true }];
    
    this.sucursalFrGr = this.formBuilder.group({
      fcsu_id: [1],
      fcsu_nombre: ['', [Validators.required]],
      fcsu_estado: ['Habilitado'],
      fcus_id: ['']
    });
    this.submit = false;
  }

  get form() {
    return this.sucursalFrGr.controls;
  }

  /** Listar todas las Sucursales de la sucursal */
  getSucursales(){
    this._sucursalService.getSucursales().subscribe(
      response => {
        if(response.status == 'Success'){
          this.sucursalData = response.sucursal;
          this.tableData = this.sucursalData;
          for (let i = 0; i <= this.tableData.length; i++) {
            this.hideme.push(true);
          }
          this.service.editSucursal$ = this.sucursalData;
          this.tables$ = this.service.tables$;
          this.total$ = this.service.total$;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Registrar/Actualizar Sucursales */
  SubmitSucursal(){
    this.submit = true;
    if (this.sucursalFrGr.invalid) {
      return;
    } else {
      this.sucursalFrGr.controls.fcus_id.setValue(this.idlogusr)
      //--Text alert
      let vtitle='', btnconf='';
      if(this.postform == 'New'){
        vtitle = 'Se procederá al registro de la sucursal'
        btnconf = 'Si, Registrar sucursal!' 
      }else{
        vtitle = 'Se procederá a la actualización de la sucursal'
        btnconf = 'Si, Actualizar sucursal!' 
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
              //--Enviar post con la información ingresada de la sucursal
              this._sucursalService.register(this.token, this.sucursalFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Guardado!',
                      'El sucursal se creó correctamente.!',
                      'success'
                    );
                  }
                  this.getSucursales();
                  this.ngOnInit();
                },
                error => {
                  console.log(error);
                  this.ngOnInit();
              });
            }else{
              //--Enviar post con la información actualizada de la sucursal
              this._sucursalService.update(this.token, this.sucursalFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Actualizado!',
                      'La información de la sucursal se actualizó correctamente.!',
                      'success'
                    );
                  }
                  this.getSucursales();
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

  /** Actualizar información de sucursal */
  editSucursal(suc, idx){
    this.postform='Edit'; 
    this.txsubmit = 'Actualizar sucursal';

    this.sucursalFrGr.controls.fcsu_id.setValue(suc.fcsu_id)
    this.sucursalFrGr.controls.fcsu_nombre.setValue(suc.fcsu_nombre)
    this.sucursalFrGr.controls.fcsu_estado.setValue(suc.fcsu_estado)
    this.sucursalFrGr.controls.fcus_id.setValue(suc.fcus_id)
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