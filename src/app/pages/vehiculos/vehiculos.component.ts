import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { AdvancedService } from './advanced.service';
import { VehiculoService } from '../../core/services/pos-services/vehiculo.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { Vehiculo } from '../../core/models/pos.models/vehiculo';

@Component({
  selector: 'app-vehiculos',
  templateUrl: './vehiculos.component.html',
  styleUrls: ['./vehiculos.component.scss'],
  providers: [UserService, AdvancedService, DecimalPipe, VehiculoService]
})

export class VehiculosComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  vehiculoFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number; postform:string='New'; txsubmit:string;

  // bread crumb items 
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean;
  // Table data
  vehiculoData: Vehiculo[];
  tableData: Vehiculo[];
  hideme: boolean[] = [];
  tables$: Observable<Vehiculo[]>;
  total$: Observable<number>;
  userPerm=[];
  selectTd=[];

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _vehiculoService: VehiculoService,
    private _router: Router,
    public service: AdvancedService 
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual --//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 65);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getVehiculos();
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
    this.postform='New'; this.txsubmit='Registrar vehículo'; 
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'vehiculos', active: true }];
    
    this.vehiculoFrGr = this.formBuilder.group({
      fctr_id: [1],
      fctr_tipo: ['Camión'],
      fctr_marca: ['Toyota'],
      fctr_anio: [2020, [Validators.required]],
      fctr_descripcion: [''],
      fctr_estado: ['Habilitado'],
      fcus_id: ['']
    });
    this.submit = false;
  }

  get form() {
    return this.vehiculoFrGr.controls;
  }

  /** Listar todos los vehiculos de la compañia */
  getVehiculos(){
    this._vehiculoService.getVehiculos().subscribe(
      response => {
        if(response.status == 'Success'){
          this.vehiculoData = response.vehiculo;
          this.tableData = this.vehiculoData;
          for (let i = 0; i <= this.tableData.length; i++) {
            this.hideme.push(true);
          }
          this.service.editVehiculo$ = this.vehiculoData;
          this.tables$ = this.service.tables$;
          this.total$ = this.service.total$;
        }
      },
      error => {
        console.log(error);
      });
  }
  
  /** Registrar/Actualizar vehiculos */
  SubmitVehiculo(){
    this.submit = true;
    if (this.vehiculoFrGr.invalid) {
      console.log('no pasa')
      return;
    } else {
      this.vehiculoFrGr.controls.fcus_id.setValue(this.idlogusr)
      //--Text alert
      let vtitle='', btnconf='';
      if(this.postform == 'New'){
        vtitle = 'Se procederá al registro del vehículo'
        btnconf = 'Si, Registrar vehículo!' 
      }else{
        vtitle = 'Se procederá a la actualización del vehículo'
        btnconf = 'Si, Actualizar vehículo!' 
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
              //--Enviar post con la información ingresada del vehículo
              this._vehiculoService.register(this.token, this.vehiculoFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Guardado!',
                      'El vehículo se creó correctamente.!',
                      'success'
                    );
                  }
                  this.getVehiculos();
                  this.ngOnInit();
                },
                error => {
                  console.log(error);
                  this.ngOnInit();
              });
            }else{
              //--Enviar post con la información actualizada del vehículo
              this._vehiculoService.update(this.token, this.vehiculoFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Actualizado!',
                      'La información del vehículo se actualizó correctamente.!',
                      'success'
                    );
                  }
                  this.getVehiculos();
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

  /** Actualizar información de vehículo */
  editVehiculo(vehi, idx){
    this.postform='Edit'; 
    this.txsubmit = 'Actualizar vehículo';

    this.vehiculoFrGr.controls.fctr_id.setValue(vehi.fctr_id)
    this.vehiculoFrGr.controls.fctr_tipo.setValue(vehi.fctr_tipo)
    this.vehiculoFrGr.controls.fctr_marca.setValue(vehi.fctr_marca)
    this.vehiculoFrGr.controls.fctr_anio.setValue(vehi.fctr_anio)
    this.vehiculoFrGr.controls.fctr_descripcion.setValue(vehi.fctr_descripcion)
    this.vehiculoFrGr.controls.fctr_estado.setValue(vehi.fctr_estado)
    this.vehiculoFrGr.controls.fcus_id.setValue(vehi.fcus_id)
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
