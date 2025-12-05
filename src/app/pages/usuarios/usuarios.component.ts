import { Component, OnInit, ViewChildren, QueryList } from '@angular/core';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { UserService } from '../../core/services/pos-services/usuario.service';
import { AdvancedService } from './advanced.service';
import { Users } from '../../core/models/pos.models/usuario';

@Component({
  selector: 'app-usuarios',
  templateUrl: './usuarios.component.html',
  styleUrls: ['./usuarios.component.scss'],
  providers: [UserService,AdvancedService,DecimalPipe]
})
export class UsuariosComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  usuarioFrGr: FormGroup;
  public isCollapsed = true;
  public userLocStr;
  public token;
  idlogusr: number;

  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean; edUser:boolean;
  // Table data
  usuarioData: Users[];
  tableData: Users[];
  hideme: boolean[] = [];
  tables$: Observable<Users[]>;
  total$: Observable<number>;
  userPerm=[];
  selectEm=[];

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _router: Router,
    public service: AdvancedService
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 10);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getUsuarios();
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
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'Usuarios', active: true }];
    
    this.usuarioFrGr = this.formBuilder.group({
      fcus_id: ['', [Validators.required]],
      fcus_nombre: ['', [Validators.required]],
      fcus_estado: ['Activo'],
      fcus_porc_desc:[0, [Validators.required]],
      usuario: ['']
    });
    this.submit = false; this.edUser=false;
  }

  get form() {
    return this.usuarioFrGr.controls;
  }

  /** Listar todos los Usuarios registrados */
  getUsuarios(){
    this._userService.getUsers().subscribe(
      response => {
        if(response.status == 'Success'){
          this.usuarioData = response.users;
          this.tableData = this.usuarioData;
          for (let i = 0; i <= this.tableData.length; i++) {
            this.hideme.push(true);
          }
          this.service.editUsuario$ = this.usuarioData;
          this.tables$ = this.service.tables$;
          this.total$ = this.service.total$;
        }
      },
      error => {
        console.log(error);
      });
  }
  
  /** Registrar Usuario a empleado existente */
  SubmitUsuario(){
    this.submit = true;
    if (this.usuarioFrGr.invalid) {
      return;
    } else {
      this.usuarioFrGr.controls.usuario.setValue(this.idlogusr)
      //--Text alert
      let vtitle='', btnconf='';
      vtitle = 'Se procederá a actualizar información del usuario'
      btnconf = 'Si, Actualizar usuario!' 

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
            //--Enviar post con la información ingresada del usuario
            this._userService.update(this.token, this.usuarioFrGr.value).subscribe(
              response => {
                if(response.status == 'Success'){
                  swalWithBootstrapButtons.fire(
                    'Guardado!',
                    'El usuario se actualizó correctamente.!',
                    'success'
                  );
                }
                this.getUsuarios();
                this.ngOnInit();
              },
              error => {
                console.log(error);
                this.ngOnInit();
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

  editUser(user){
    this.usuarioFrGr.controls.fcus_id.setValue(user.fcus_id)
    this.usuarioFrGr.controls.fcus_nombre.setValue(user.fcus_nombre)
    this.usuarioFrGr.controls.fcus_estado.setValue(user.fcus_estado)
    this.usuarioFrGr.controls.fcus_porc_desc.setValue(user.fcus_porc_desc)
    this.edUser=true;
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
