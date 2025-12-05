import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { DivisionService } from '../../core/services/pos-services/division.service';
import { AdvancedService } from './advanced.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { Division } from '../../core/models/pos.models/division';

@Component({
  selector: 'app-divisiones',
  templateUrl: './divisiones.component.html',
  styleUrls: ['./divisiones.component.scss'],
  providers: [UserService, DivisionService, AdvancedService, DecimalPipe]
})
export class DivisionesComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  divisionFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number; postform:string='New'; txsubmit:string;

  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean;
  // Table data
  divisionData: Division[];
  tableData: Division[];
  hideme: boolean[] = [];
  tables$: Observable<Division[]>;
  total$: Observable<number>;
  userPerm=[];
  
  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _divisionService: DivisionService,
    private _router: Router,
    public service: AdvancedService
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 16);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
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
    this.postform='New'; this.txsubmit='Registrar división'; 
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'Divisiones', active: true }];
    
    this.divisionFrGr = this.formBuilder.group({
      fcds_id: [1],
      fcds_codigo: ['', [Validators.required]],
      fcds_nombre: ['', [Validators.required]],
      fcds_estado: ['Habilitado'],
      fcus_id: ['']
    });
    this.submit = false;
  }

  get form() {
    return this.divisionFrGr.controls;
  }

  /** Listar todas las divisiones registradas */
  getDivisiones(){
    this._divisionService.getDivisiones().subscribe(
      response => {
        if(response.status == 'Success'){
          this.divisionData = response.division;
          this.tableData = this.divisionData;
          for (let i = 0; i <= this.tableData.length; i++) {
            this.hideme.push(true);
          }
          this.service.editDivision$ = this.divisionData;
          this.tables$ = this.service.tables$;
          this.total$ = this.service.total$;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Registrar/Actualizar divisiones */
  SubmitDivision(){
    this.submit = true;
    if (this.divisionFrGr.invalid) {
      return;
    } else {
      this.divisionFrGr.controls.fcus_id.setValue(this.idlogusr)
      //--Text alert
      let vtitle='', btnconf='';
      if(this.postform == 'New'){
        vtitle = 'Se procederá al registro de la división'
        btnconf = 'Si, Registrar división!' 
      }else{
        vtitle = 'Se procederá a la actualización de la división'
        btnconf = 'Si, Actualizar división!' 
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
              //--Enviar post con la información ingresada de la división
              this._divisionService.register(this.token, this.divisionFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Guardada!',
                      'La división se creó correctamente.!',
                      'success'
                    );
                  }
                  this.getDivisiones();
                  this.ngOnInit();
                },
                error => {
                  console.log(error);
                  this.ngOnInit();
              });
            }else{
              //--Enviar post con la información actualizada de la división
              this._divisionService.update(this.token, this.divisionFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Actualizado!',
                      'La información de la división se actualizó correctamente.!',
                      'success'
                    );
                  }
                  this.getDivisiones();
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

  /** Actualizar información de división */
  editDivision(uni){
    this.postform='Edit'; 
    this.txsubmit = 'Actualizar división';

    this.divisionFrGr.controls.fcds_id.setValue(uni.fcds_id)
    this.divisionFrGr.controls.fcds_codigo.setValue(uni.fcds_codigo)
    this.divisionFrGr.controls.fcds_nombre.setValue(uni.fcds_nombre)
    this.divisionFrGr.controls.fcds_estado.setValue(uni.fcds_estado)
    this.divisionFrGr.controls.fcus_id.setValue(uni.fcus_id)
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
