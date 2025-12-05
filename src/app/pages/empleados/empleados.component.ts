import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { AdvancedService } from './advanced.service';
import { EmpleadoService } from '../../core/services/pos-services/empleado.service';
import { SucursalService } from 'src/app/core/services/pos-services/sucursal.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { PermisoService } from '../../core/services/pos-services/permiso.service';
import { Empleado } from '../../core/models/pos.models/empleado';
import { DetPermisos } from '../../core/models/pos.models/permiso';

@Component({
  selector: 'app-empleados',
  templateUrl: './empleados.component.html',
  styleUrls: ['./empleados.component.scss'],
  providers: [UserService, EmpleadoService, PermisoService, SucursalService, AdvancedService, DecimalPipe]
})
export class EmpleadosComponent implements OnInit {

  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  empleadoFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number; postform:string='New'; txsubmit:string;  nombrec:string;
  dvident:boolean;
  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean; 
  // Table data
  empleadoData: Empleado[];
  tableData: Empleado[];
  hideme: boolean[] = [];
  tables$: Observable<Empleado[]>;
  total$: Observable<number>;
  userPerm=[];
  selectPf=[];
  permisosEmp=[];
  detpermisoData: DetPermisos[]=[]; selectSuc=[];

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _empleadoService: EmpleadoService,
    private _permisoService: PermisoService,
    private _sucursalService: SucursalService,
    private _router: Router,
    public service: AdvancedService
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 12);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getEmpleados();
        this.getPerfiles();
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
    this.postform='New'; this.txsubmit='Registrar empleado'; this.dvident=false;
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'empleados', active: true }];
    let fechoy=new Date(), tpf=1; 
    let vfecha = this.formatoFecha(tpf, fechoy);

    this.empleadoFrGr = this.formBuilder.group({
      fcem_id: [1],
      fcem_primer_nombre: ['', [Validators.required]],
      fcem_segundo_nombre: [''],
      fcem_primer_apellido: ['', [Validators.required]],
      fcem_segundo_apellido: [''],
      fcem_identidad: ['', [Validators.required, Validators.minLength(13)]],
      fcem_direccion: ['', [Validators.required]],
      fcem_telefono: ['', [Validators.required]],
      fcem_correo: ['',Validators.pattern('[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,3}$')],
      fcem_fecha_nacimiento: [vfecha, [Validators.required]],
      fcem_nombre_completo: [''],
      fcem_estado: ['Habilitado'],
      fcpf_id: ['', [Validators.required]],
      fcsu_id: [1, [Validators.required]],
      fcus_id: ['']
    });
    this.submit = false;
  }

  get form() {
    return this.empleadoFrGr.controls;
  }

  /** Listar todos los empleados */
  getEmpleados(){
    this._empleadoService.getEmpleados().subscribe(
      response => {
        if(response.status == 'Success'){
          this.empleadoData = response.employees;
          this.tableData = this.empleadoData;
          for (let i = 0; i <= this.tableData.length; i++) {
            this.hideme.push(true);
          }
          this.service.editEmpleado$ = this.empleadoData;
          this.tables$ = this.service.tables$;
          this.total$ = this.service.total$;
        }
      },
      error => {
        console.log(error);
      });
  }
  getPerfiles(){
    this._userService.getProfile().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectPf = response.profile;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Listar todas las Sucursales de la sucursal */
  getSucursales(){
    this._sucursalService.getSucursalsl().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectSuc = response.sucursal;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Registrar/Actualizar empleados */ 
  SubmitEmployee(){
    this.submit = true;
    if (this.empleadoFrGr.invalid) {
      return;
    } else {
      this.empleadoFrGr.controls.fcus_id.setValue(this.idlogusr)
      //--Text alert
      let vtitle='', btnconf='';
      if(this.postform == 'New'){
        vtitle = 'Se procederá al registro del empleado'
        btnconf = 'Si, Registrar empleado!' 
      }else{
        vtitle = 'Se procederá a la actualización del empleado'
        btnconf = 'Si, Actualizar empleado!' 
      }
      this.nombrec = this.form.fcem_primer_nombre.value;
      if(this.form.fcem_segundo_nombre.value){
        this.nombrec += ' ' + this.form.fcem_segundo_nombre.value;
      }
      this.nombrec += ' ' + this.form.fcem_primer_apellido.value;
      if(this.form.fcem_segundo_apellido.value){
        this.nombrec += ' ' + this.form.fcem_segundo_apellido.value;
      }
      this.empleadoFrGr.controls.fcem_nombre_completo.setValue(this.nombrec)
      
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
            this.empleadoFrGr.controls.fcus_id.setValue(this.idlogusr)
            if(this.postform == 'New'){
              //--Enviar post con la información ingresada del empleado
              this._empleadoService.register(this.token, this.empleadoFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    if(response.type == 'Ok'){
                      swalWithBootstrapButtons.fire(
                        'Guardado!',
                        'El empleado se creó correctamente.!',
                        'success'
                      );
                      let idpf = this.empleadoFrGr.controls.fcpf_id.value;
                      let idemreg = response.employee;
                      this.getPermisosEmp(idpf, idemreg) 
                    }else if(response.type == 'ExIden'){
                      this.dvident=true;
                    }
                  }
                  this.getEmpleados();
                  this.ngOnInit();
                },
                error => {
                  console.log(error);
                  this.ngOnInit();
              });
            }else{
              //--Enviar post con la información actualizada del empleado
              this._empleadoService.update(this.token, this.empleadoFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Actualizado!',
                      'La información del empleado se actualizó correctamente.!',
                      'success'
                    );
                  }
                  this.getEmpleados();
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
  //--Cargar permisos para la creación del nuevo empleado 
  getPermisosEmp(idpf, idem){
    this._permisoService.getPermisospf(idpf).subscribe(
      response => {
        if(response.status == 'Success'){
          this.permisosEmp = response.permisos;
          this.getIdUser(idem);
        }
      },
      error => {
        console.log(error);
      });
  }
  /** LLenar array para de detalle de permisos*/
  getIdUser(idu){
    this.permisosEmp.map((perm) =>{
      this.detpermisoData.push({estado: 'Habilitado', id: perm.id, nombre: '', iduser: idu, usuario:this.idlogusr});
    });
    this.regPermisos();
  }
  regPermisos(){
    this._permisoService.register(this.token, this.detpermisoData).subscribe(
      response => {
        if(response.status == 'Success'){
          this.getEmpleados();
          this.ngOnInit();
        }
      },
      error => {
        console.log(error);
        this.ngOnInit();
    });
  }
  /** Actualizar información de empleado */
  editEmpleado(emp){
    this.postform='Edit'; 
    this.txsubmit = 'Actualizar empleado';
    let ftp=2;
    let efecha = this.formatoFecha(ftp, emp.fcem_fecha_nacimiento)

    this.empleadoFrGr.controls.fcem_id.setValue(emp.fcem_id)
    this.empleadoFrGr.controls.fcem_primer_nombre.setValue(emp.fcem_primer_nombre)
    this.empleadoFrGr.controls.fcem_segundo_nombre.setValue(emp.fcem_segundo_nombre)
    this.empleadoFrGr.controls.fcem_primer_apellido.setValue(emp.fcem_primer_apellido)
    this.empleadoFrGr.controls.fcem_segundo_apellido.setValue(emp.fcem_segundo_apellido)
    this.empleadoFrGr.controls.fcem_identidad.setValue(emp.fcem_identidad)
    this.empleadoFrGr.controls.fcem_direccion.setValue(emp.fcem_direccion)
    this.empleadoFrGr.controls.fcem_telefono.setValue(emp.fcem_telefono)
    this.empleadoFrGr.controls.fcem_correo.setValue(emp.fcem_correo)
    this.empleadoFrGr.controls.fcem_fecha_nacimiento.setValue(efecha) 
    this.empleadoFrGr.controls.fcem_estado.setValue(emp.fcem_estado)  
    this.empleadoFrGr.controls.fcpf_id.setValue(emp.fcpf_id)
    this.empleadoFrGr.controls.fcus_id.setValue(emp.fcus_id)
    this.empleadoFrGr.controls.fcsu_id.setValue(emp.fcsu_id)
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
  formatoFecha(tp, vfecha) {
    let fecha, yy;
    if(tp == 1){
      fecha = new Date();
      yy = 2000
    }else{
      fecha = new Date(vfecha);
      yy = fecha.getFullYear()
    }
    let dd = fecha.getDate()
    let mm = fecha.getMonth() + 1

    let vd = dd < 10 ? '0'+dd : dd
    let vm = mm < 10 ? '0'+mm : mm
    
    let cfecha = yy +'-'+vm+'-'+vd 

    return cfecha
  }
}