import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { AdvancedService } from './advanced.service';
import { UniMedService } from '../../core/services/pos-services/unimed.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { Unidadm } from '../../core/models/pos.models/unidadm';

@Component({
  selector: 'app-unidad-medida',
  templateUrl: './unidad-medida.component.html',
  styleUrls: ['./unidad-medida.component.scss'],
  providers: [UserService, UniMedService, AdvancedService, DecimalPipe]
})
export class UnidadMedidaComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  unidadFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number; postform:string='New'; txsubmit:string;

  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean;
  // Table data
  unidadmData: Unidadm[];
  tableData: Unidadm[];
  hideme: boolean[] = [];
  tables$: Observable<Unidadm[]>;
  total$: Observable<number>;
  userPerm=[];
  
  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _unidadService: UniMedService,
    private _router: Router,
    public service: AdvancedService
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 19);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getUnidades();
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
    this.postform='New'; this.txsubmit='Registrar unidad'; 
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'Unidades de Medida', active: true }];
    
    this.unidadFrGr = this.formBuilder.group({
      fcun_id: [1],
      fcun_nombre: ['', [Validators.required]],
      fcun_abreviatura: ['', [Validators.required]],
      fcus_id: ['']
    });
    this.submit = false;
  }

  get form() {
    return this.unidadFrGr.controls;
  }

  /** Listar todas las Unidades de medida registradas */
  getUnidades(){
    this._unidadService.getUniMeds().subscribe(
      response => {
        if(response.status == 'Success'){
          this.unidadmData = response.unimed;
          this.tableData = this.unidadmData;
          for (let i = 0; i <= this.tableData.length; i++) {
            this.hideme.push(true);
          }
          this.service.editUnidadm$ = this.unidadmData;
          this.tables$ = this.service.tables$;
          this.total$ = this.service.total$;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Registrar/Actualizar Unidades */
  Submitunidad(){
    this.submit = true;
    if (this.unidadFrGr.invalid) {
      return;
    } else {
      this.unidadFrGr.controls.fcus_id.setValue(this.idlogusr)
      //--Text alert
      let vtitle='', btnconf='';
      if(this.postform == 'New'){
        vtitle = 'Se procederá al registro de la unidad de medida'
        btnconf = 'Si, Registrar unidad!' 
      }else{
        vtitle = 'Se procederá a la actualización de la unidad de medida'
        btnconf = 'Si, Actualizar unidad!' 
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
              //--Enviar post con la información ingresada de la unidad
              this._unidadService.register(this.token, this.unidadFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Guardada!',
                      'La unidad de medida se creó correctamente.!',
                      'success'
                    );
                  }
                  this.getUnidades();
                  this.ngOnInit();
                },
                error => {
                  console.log(error);
                  this.ngOnInit();
              });
            }else{
              //--Enviar post con la información actualizada de la unidad
              this._unidadService.update(this.token, this.unidadFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Actualizado!',
                      'La información de la unidad de medida se actualizó correctamente.!',
                      'success'
                    );
                  }
                  this.getUnidades();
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

  /** Actualizar información de unidad */
  editUniMed(uni){
    this.postform='Edit'; 
    this.txsubmit = 'Actualizar unidad';

    this.unidadFrGr.controls.fcun_id.setValue(uni.fcun_id)
    this.unidadFrGr.controls.fcun_nombre.setValue(uni.fcun_nombre)
    this.unidadFrGr.controls.fcun_abreviatura.setValue(uni.fcun_abreviatura)
    this.unidadFrGr.controls.fcus_id.setValue(uni.fcus_id)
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
