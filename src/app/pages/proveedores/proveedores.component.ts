import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { AdvancedService } from './advanced.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { ProveedorService } from '../../core/services/pos-services/proveedor.service';
import { Proveedor } from '../../core/models/pos.models/proveedor';

@Component({
  selector: 'app-proveedores',
  templateUrl: './proveedores.component.html',
  styleUrls: ['./proveedores.component.scss'],
  providers: [UserService, ProveedorService, AdvancedService, DecimalPipe]
})
export class ProveedoresComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  proveedorFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number; postform:string='New'; txsubmit:string;  
  dvrtn:boolean;
  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean; 
  // Table data
  proveedorData: Proveedor[];
  tableData: Proveedor[];
  hideme: boolean[] = [];
  tables$: Observable<Proveedor[]>;
  total$: Observable<number>;
  userPerm=[];
  selectTd=[];

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _proveedorService: ProveedorService,
    private _router: Router,
    public service: AdvancedService
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 13);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getProveedores();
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
    this.postform='New'; this.txsubmit='Registrar proveedor'; this.dvrtn=false;
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'proveedores', active: true }];
    
    this.proveedorFrGr = this.formBuilder.group({
      fcpv_id: [1],
      fcpv_nombre: ['', [Validators.required]],
      fcpv_rtn: [''],
      fcpv_direccion: ['', [Validators.required]],
      fcpv_telefono: ['', [Validators.required]],
      fcpv_correo: ['-', [Validators.required, Validators.pattern('[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,3}$')]],
      fcpv_web: ['-'],
      fcpv_nombre_contacto: ['-', [Validators.required]],
      fcpv_tel_contacto: ['9'],
      fcpv_estado: ['Habilitado'],
      fcus_id: [1]
    });
    this.submit = false;
  }

  get form() {
    return this.proveedorFrGr.controls;
  }

  /** Listar todos los proveedores */
  getProveedores(){
    this._proveedorService.getProveedores().subscribe(
      response => {
        if(response.status == 'Success'){
          this.proveedorData = response.supplier;
          this.tableData = this.proveedorData;
          for (let i = 0; i <= this.tableData.length; i++) {
            this.hideme.push(true);
          }
          this.service.editProveedor$ = this.proveedorData;
          this.tables$ = this.service.tables$;
          this.total$ = this.service.total$;
        }
      },
      error => {
        console.log(error);
      });
  }
  
  /** Registrar/Actualizar proveedores
   */ 
  SubmitProveedor(){
    this.submit = true;
    if (this.proveedorFrGr.invalid) {
      return;
    } else {
      this.proveedorFrGr.controls.fcus_id.setValue(this.idlogusr)
      //--Text alert
      let vtitle='', btnconf='';
      if(this.postform == 'New'){
        vtitle = 'Se procederá al registro del proveedor'
        btnconf = 'Si, Registrar proveedor!' 
      }else{
        vtitle = 'Se procederá a la actualización del proveedor'
        btnconf = 'Si, Actualizar proveedor!' 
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
            this.proveedorFrGr.controls.fcus_id.setValue(this.idlogusr)
            if(this.postform == 'New'){
              //--Enviar post con la información ingresada del proveedor
              this._proveedorService.register(this.token, this.proveedorFrGr.value).subscribe(
                response => {
                  //console.log('response: ' + JSON.stringify(response))
                  if(response.status == 'Success'){
                    if(response.type == 'Ok'){
                      swalWithBootstrapButtons.fire(
                        'Guardado!',
                        'El proveedor se creó correctamente.!',
                        'success'
                      );
                    }else if(response.type == 'ExRtn'){
                      this.dvrtn=true;
                    }
                  }
                  this.getProveedores();
                  this.ngOnInit();
                },
                error => {
                  console.log(error);
                  this.ngOnInit();
              });
            }else{
              //--Enviar post con la información actualizada del proveedor
              this._proveedorService.update(this.token, this.proveedorFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Actualizado!',
                      'La información del proveedor se actualizó correctamente.!',
                      'success'
                    );
                  }
                  this.getProveedores();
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

  /** Actualizar información de proveedor */
  editproveedor(prov){
    this.postform='Edit'; 
    this.txsubmit = 'Actualizar proveedor';
    
    this.proveedorFrGr.controls.fcpv_id.setValue(prov.fcpv_id)
    this.proveedorFrGr.controls.fcpv_nombre.setValue(prov.fcpv_nombre)
    this.proveedorFrGr.controls.fcpv_rtn.setValue(prov.fcpv_rtn)
    this.proveedorFrGr.controls.fcpv_direccion.setValue(prov.fcpv_direccion)
    this.proveedorFrGr.controls.fcpv_telefono.setValue(prov.fcpv_telefono)
    this.proveedorFrGr.controls.fcpv_correo.setValue(prov.fcpv_correo)
    this.proveedorFrGr.controls.fcpv_web.setValue(prov.fcpv_web)   
    this.proveedorFrGr.controls.fcpv_nombre_contacto.setValue(prov.fcpv_nombre_contacto)
    this.proveedorFrGr.controls.fcpv_tel_contacto.setValue(prov.fcpv_tel_contacto)
    this.proveedorFrGr.controls.fcpv_estado.setValue(prov.fcpv_estado)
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
