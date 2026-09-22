import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { AdvancedService } from './advanced.service';
import { ClienteService } from '../../core/services/pos-services/cliente.service';
import { UserService } from '../../core/services/pos-services/usuario.service'; 
import { Cliente } from '../../core/models/pos.models/cliente';

@Component({
  selector: 'app-clientes',
  templateUrl: './clientes.component.html',
  styleUrls: ['./clientes.component.scss'],
  providers: [UserService, ClienteService, AdvancedService, DecimalPipe]
})

export class ClientesComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  clienteFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number; postform:string='New'; txsubmit:string; nombrec:string; dvident:boolean; idperfil:number;
  otcredito:boolean; vcredito:boolean; dvrtn:boolean; dvclicomp:boolean; dvsalpos:boolean;
  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean; 
  // Table data
  clienteData: Cliente[];
  tableData: Cliente[];
  hideme: boolean[] = [];
  tables$: Observable<Cliente[]>;
  total$: Observable<number>;
  userPerm=[];
  selectTd=[];

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _clienteService: ClienteService,
    private _router: Router,
    public service: AdvancedService
  ) { 
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 14);
      if(idperm){
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.idperfil = this.userLocStr.usr[0].idpf;
        this.getClientes();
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
    this.postform='New'; this.txsubmit='Registrar cliente'; this.dvident=false; this.otcredito=false; this.vcredito=false; this.dvrtn=false;
    this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'clientes', active: true }];
    
    this.clienteFrGr = this.formBuilder.group({
      fccl_id: [1],
      fccl_primer_nombre: ['', [Validators.required]],
      fccl_segundo_nombre: [''],
      fccl_primer_apellido: ['', [Validators.required]],
      fccl_segundo_apellido: [''],
      fccl_nombre_completo: [''],
      fccl_identidad: [''],
      fccl_rtn: [''],
      fccl_direccion: [''],
      fccl_direccion_envio: [''],
      fccl_telefono: [''],
      fccl_correo: ['',Validators.pattern('[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,3}$')],
      fccl_estado: ['Habilitado'],
      fccl_credito: ['No'],
      fccl_limite_credito: [0],
      fccl_credito_actual: [0],
      fccl_credito_disponible: ['0'],
      fcus_id: [''],
      fccl_saldo_positivo: [0, [Validators.required, Validators.min(0)]],
      fccl_mayorista: ['No']
    });
    this.submit = false; this.dvclicomp=false; this.dvsalpos=false;
  }

  get form() {
    return this.clienteFrGr.controls;
  }

  /** Listar todos los clientes de la sucursal */
  getClientes(){
    this._clienteService.getClientes().subscribe(
      response => {
        if(response.status == 'Success'){
          this.clienteData = response.customer;
          this.tableData = this.clienteData;
          for (let i = 0; i <= this.tableData.length; i++) {
            this.hideme.push(true);
          }
          this.service.editClient$ = this.clienteData;
          this.tables$ = this.service.tables$;
          this.total$ = this.service.total$;
        }
      },
      error => {
        console.log(error);
      });
  }
  
  /** Registrar/Actualizar clientes */
  SubmitCliente(){
    this.submit = true;
    let cbcredito = this.clienteFrGr.controls.fccl_credito.value;
    let vrcredito = this.clienteFrGr.controls.fccl_limite_credito.value;

    if (this.clienteFrGr.invalid) {
      return;
    } else if(cbcredito == "Si" && vrcredito == '') {
      this.vcredito=true;
      return;
    }else{
      this.clienteFrGr.controls.fcus_id.setValue(this.idlogusr);
      this.dvident=false; this.dvrtn=false; this.dvclicomp=false;
      
      //--Text alert
      let vtitle='', btnconf='';
      if(this.postform == 'New'){
        vtitle = 'Se procederá al registro del cliente'
        btnconf = 'Si, Registrar cliente!' 
      }else{
        vtitle = 'Se procederá a la actualización del cliente'
        btnconf = 'Si, Actualizar cliente!' 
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
            this.nombrec = this.form.fccl_primer_nombre.value;
            if(this.form.fccl_segundo_nombre.value){
              this.nombrec += ' ' + this.form.fccl_segundo_nombre.value;
            }
            this.nombrec += ' ' + this.form.fccl_primer_apellido.value;
            if(this.form.fccl_segundo_apellido.value){
              this.nombrec += ' ' + this.form.fccl_segundo_apellido.value;
            }
            this.clienteFrGr.controls.fcus_id.setValue(this.idlogusr)
            this.clienteFrGr.controls.fccl_nombre_completo.setValue(this.nombrec)
            if(this.postform == 'New'){
              //--Enviar post con la información ingresada del cliente
              this._clienteService.register(this.token, this.clienteFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    if(response.type == 'Ok'){
                      swalWithBootstrapButtons.fire(
                        'Guardado!',
                        'El cliente se creó correctamente.!',
                        'success'
                      );
                      this.getClientes();
                      this.ngOnInit();
                    }else if(response.type == 'ExId'){
                      this.dvident=true;
                    }else if(response.type == 'ExRtn'){
                      this.dvrtn=true;
                    }else if(response.type == 'ExCl'){
                      this.dvclicomp=true;
                    }
                  }
                },
                error => {
                  console.log(error);
                  this.ngOnInit();
              });
            }else{
              //--Enviar post con la información actualizada del cliente
              this._clienteService.update(this.token, this.clienteFrGr.value).subscribe(
                response => {
                  if(response.status == 'Success'){
                    swalWithBootstrapButtons.fire(
                      'Actualizado!',
                      'La información del cliente se actualizó correctamente.!',
                      'success'
                    );
                  }
                  this.getClientes();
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

  /** Actualizar información de cliente */
  editCliente(cli){
    this.postform='Edit'; 
    this.txsubmit = 'Actualizar Cliente';
    let vcred = cli.fccl_credito;
    if(vcred == 'Si'){
      this.otcredito=true;
    }else{
      this.otcredito=false;
    }
    /** Validar si usuario es administrador para mostrar campo de saldo positivo */
    if(this.idperfil == 1 || this.idperfil == 2 || this.idperfil == 3 || this.idperfil == 6 ){
      this.dvsalpos=true;
    }
    this.clienteFrGr.controls.fccl_id.setValue(cli.fccl_id)
    this.clienteFrGr.controls.fccl_primer_nombre.setValue(cli.fccl_primer_nombre)
    this.clienteFrGr.controls.fccl_segundo_nombre.setValue(cli.fccl_segundo_nombre)
    this.clienteFrGr.controls.fccl_primer_apellido.setValue(cli.fccl_primer_apellido)
    this.clienteFrGr.controls.fccl_segundo_apellido.setValue(cli.fccl_segundo_apellido)
    this.clienteFrGr.controls.fccl_identidad.setValue(cli.fccl_identidad)
    this.clienteFrGr.controls.fccl_rtn.setValue(cli.fccl_rtn)
    this.clienteFrGr.controls.fccl_direccion.setValue(cli.fccl_direccion)
    this.clienteFrGr.controls.fccl_direccion_envio.setValue(cli.fccl_direccion_envio)
    this.clienteFrGr.controls.fccl_telefono.setValue(cli.fccl_telefono)
    this.clienteFrGr.controls.fccl_correo.setValue(cli.fccl_correo)
    this.clienteFrGr.controls.fccl_estado.setValue(cli.fccl_estado)
    this.clienteFrGr.controls.fccl_credito.setValue(vcred)
    this.clienteFrGr.controls.fccl_limite_credito.setValue(cli.fccl_limite_credito)
    this.clienteFrGr.controls.fccl_credito_actual.setValue(cli.fccl_credito_actual)
    this.clienteFrGr.controls.fcus_id.setValue(cli.fcus_id)
    this.clienteFrGr.controls.fccl_saldo_positivo.setValue(cli.fccl_saldo_positivo)
    this.clienteFrGr.controls.fccl_mayorista.setValue(cli.fccl_mayorista)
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

  chCredito(){
    let chcred = this.clienteFrGr.controls.fccl_credito.value
    if(chcred == 'Si'){
      this.otcredito=true;
    }else{
      this.otcredito=false;
    }
  }
}
