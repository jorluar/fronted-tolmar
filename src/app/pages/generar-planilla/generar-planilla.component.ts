import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AdvancedSortableDirective, SortEvent } from '../../shared/directive/advanced-sortable.directive';
import { TipoIngresoService } from '../../core/services/pos-services/tipo-ingreso.service';
import { TipoDeduccionService } from '../../core/services/pos-services/tipo-deduccion.service';
import { UserService } from '../../core/services/pos-services/usuario.service';
import { PlanillaPagoService } from 'src/app/core/services/pos-services/planilla-pago.service';
import { EmpleadoService } from 'src/app/core/services/pos-services/empleado.service';
import { AdvancedService } from './advanced.service';
import { AdvancedServiced } from './advancedet.service';
import { PlanillaPago } from '../../core/models/pos.models/planilla-pago';
import { DetPlanillap } from '../../core/models/pos.models/detplani';
import {DateTime} from 'luxon'
import * as pdfMake from "pdfmake/build/pdfmake";
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
(<any>pdfMake).vfs = pdfFonts.pdfMake.vfs;

interface DataPlan {
  trans: string;
  valor: string
}
type TableRow = [string, string]

@Component({
  selector: 'app-generar-planilla',
  templateUrl: './generar-planilla.component.html',
  styleUrls: ['./generar-planilla.component.scss'],
  providers: [UserService, TipoIngresoService, TipoDeduccionService, EmpleadoService, PlanillaPagoService, AdvancedService, AdvancedServiced, DecimalPipe]
})
export class GenerarPlanillaComponent implements OnInit {
  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;
  planillaFrGr: FormGroup;
  ingrdedFrGr: FormGroup;
  public userLocStr;
  public token;
  idlogusr: number; vplanig:boolean; nplanilla:string; empname:string; planigexists:boolean; emplaninoex:boolean; plaexists:boolean;
  nameDed:string; ningded:string; dvdetplani:boolean; vnomina:string; nempleado:string; totalin:any; totalde:any; totalpg:any;
  // bread crumb items
  breadCrumbItems: Array<{}>;
  // Form submition
  submit: boolean; 
  // Table data
  planillaData: PlanillaPago[];
  tableData: PlanillaPago[];
  hideme: boolean[] = [];
  tables$: Observable<PlanillaPago[]>;
  total$: Observable<number>;
  // Table data
  planillaDatad: DetPlanillap[];
  tableDatad: DetPlanillap[];
  hidemed: boolean[] = [];
  tablesd$: Observable<DetPlanillap[]>;
  totald$: Observable<number>;
  userPerm=[];
  selectTp=[];
  selectPg=[];
  selectEmp=[];
  arrIngresos=[];
  arrDeducc=[];
  arrVoucher=[];
  arrPdfi=[];
  arrPdfd=[];

  constructor(
    public formBuilder: FormBuilder,
    private _userService: UserService,
    private _tipoingresoService: TipoIngresoService,
    private _tipodeduccionService: TipoDeduccionService,
    private _planillapService: PlanillaPagoService,
    private _empleadoService: EmpleadoService,
    private _router: Router,
    private modalService: NgbModal,
    public service: AdvancedService,
    public serviced: AdvancedServiced
  ) {
    this.userLocStr = this._userService.getIdentity();
    this.token = this.userLocStr.token;
    this.userPerm = this.userLocStr.permiso;
    if(this.token){
      //--Verificar si usuario logueado puede acceder al módulo actual--//
      let idperm = this.userPerm.find(({ fcpe_numero }) => fcpe_numero === 44);
      if(idperm){
        this.breadCrumbItems = [{ label: 'Configuración' }, { label: 'Generar planilla de pago', active: true }];
        this.idlogusr = this.userLocStr.usr[0].fcus_id;
        this.getPlanillaPago(); //--Todas las planillas de pago
        this.getTipoPlan(); //--Listar tipos de planilla
        this.getPlanillaGn(); //--Todas las planillas de pago generadas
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
    let vfechai = this.formatoFechac('i');
    let vfechaf = this.formatoFechac('f');

    this.planillaFrGr = this.formBuilder.group({
      fctn_id: ['', [Validators.required]],
      fcpn_id: [1, [Validators.required]],
      fcem_id: [1, [Validators.required]],
      fcpn_periodo: [0],
      fcus_id: [0],
      frecpago:[''],
      total_pago: [0],
      fechai: vfechai,
      fechaf: vfechaf
    });
    this.ingrdedFrGr = this.formBuilder.group({
      fcdpn_id: [''],
      nombre:[''],
      fcdpn_valor: ['', [Validators.required, Validators.min(1)]]
    });

    this.submit=false; this.vplanig=false; this.empname=''; this.arrIngresos=[]; this.arrDeducc=[];
    this.dvdetplani=false; this.plaexists=false;
  }
  
  get form() {
    return this.planillaFrGr.controls;
  }

  get formd() {
    return this.ingrdedFrGr.controls;
  }
  //--Modal para modificar ingresos de un empleado--
  modEditIngreso(largeDataModal: any) {
    this.modalService.open(largeDataModal, { size: 'lg', centered: true });
  }

  //--Modal para ver detalle de ingresos/deducciones de un empleado--
  modDetEmp(largeDataModal: any) {
    this.modalService.open(largeDataModal, { size: 'lg', centered: true });
  }

  //--Modal para modificar ingresos de un empleado--
  modEditDeduc(largeDataModal: any) {
    this.modalService.open(largeDataModal, { size: 'lg', centered: true });
  }

  //--Resetear formulario al hacer clic en el menu--
  navclic(){
    this.ngOnInit();
  }
  /**Detalle de Voucher de empleado especifico en modal */
  detVoucher(idemp, nemp){
    let idplan = parseInt(this.form.fcpn_id.value);

    this.arrVoucher=[]; this.nempleado=nemp;

    this._planillapService.getDetVoucher(idplan, idemp).subscribe(
      response => {
        //console.log('resp: ' + JSON.stringify(response))
        if(response.status == 'Success'){
          this.arrVoucher = response.payroll;
        }
      },
      error => {
        console.log(error);
      });
  }
  /**Listar los tipos de planilla registrados */
  getTipoPlan(){
    this._planillapService.getTiposPlanilla().subscribe(
      response => {
        if(response.status == 'Success'){
          this.selectTp = response.tpayroll;
        }
      },
      error => {
        console.log(error);
      });
  }
  /** Listar todas las planillas de pago */
  getPlanillaPago(){
    this._planillapService.getPlanillaPagos().subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.planillaData = response.payroll;
            this.tableData = this.planillaData;
            for (let i = 0; i <= this.tableData.length; i++) {
              this.hideme.push(true);
            }
            this.service.editPlanillap$ = this.planillaData;
            this.tables$ = this.service.tables$;
            this.total$ = this.service.total$;
          }else{
            console.log('no hay planilla')
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  /**Cerrar una planilla */
  closePlani(idPlan){
    let vtitle='Se procederá a cerrar la nómina seleccionada.!', btnconf='Si, Cerrar';
    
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
          this._planillapService.closePayroll(idPlan).subscribe(
            response => {
              if(response.status == 'Success'){
                  swalWithBootstrapButtons.fire(
                    'Guardado!',
                    'Se cerró la planilla correctamente.!',
                    'success'
                  );
                  this.planigexists=false;
                  this.dvdetplani=false;
                  this.getPlanillaPago();
              }
            },
            error => {
              console.log(error);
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
  /**Eliminar movimiento ingreso/deduccion */
  delMov(idm, tp){
    let btnconf='Si, Eliminar'
    let vtitle='';
    if(tp == 'I'){
      vtitle='Se procederá a eliminar el ingreso seleccionado!';
    }else{
      vtitle='Se procederá a eliminar la deducción seleccionada!';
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
          this._planillapService.delDetallePlan(idm).subscribe(
            response => {
              if(response.status == 'Success'){
                swalWithBootstrapButtons.fire(
                  'Eliminado!',
                  'Se eliminó el registro correctamente.!',
                  'success'
                );
                if(tp == "I"){
                  this.ingEmployee();
                }else{
                  this.dedEmployee();
                } 
              }
            },
            error => {
              console.log(error);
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
  /**Detalle de una planilla especifica */
  detPlanip(iplan){
    let idplani = iplan.fcpn_id;
    this.form.fcpn_id.setValue(idplani);
    this.vnomina = iplan.fcpn_periodo + '-' + iplan.fctn_nombre;
    let toti = parseFloat(iplan.fcpn_total_ingresos)
    let totd = parseFloat(iplan.fcpn_total_deducciones)

    let totp = toti - totd;
    let vtotp=0;
    if(totp >= 0){
      vtotp = +totp.toFixed(2)
    }
    this.form.total_pago.setValue('L. '+vtotp)
    
    this._planillapService.detallePlan(idplani).subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.dvdetplani=true;
            let arrPay = response.payroll;
            let ting=0, tded=0, idemg=0, newreg=0, detEmp=[], nempl='', lastn='';
            arrPay.map((tran)=>{
              let idem = parseInt(tran.idem);
              let ving = parseFloat(tran.Ingresos);
              let vded = parseFloat(tran.Deducciones);
              nempl = tran.Empleado;

              if(idem != idemg){
                if(idemg > 0){
                  newreg=1;
                }
                if(newreg == 1){
                  let vtot=ting-tded;
                  detEmp.push({idem: idemg, Empleado: lastn, Ingresos: ting, Deducciones: tded, total:vtot, idplan: idplani});
                }
                ting=0; tded=0;
                ting = ving;
                tded = vded;                
              }else{
                ting += ving;
                tded += vded;
              }
              lastn=nempl;
              idemg = idem;
            });
            let vtot=ting-tded;
            detEmp.push({idem: idemg, Empleado: lastn, Ingresos: ting, Deducciones: tded, total:vtot, idplan: idplani});
            //console.log('final: ' + JSON.stringify(detEmp))
            this.planillaDatad = detEmp;
            this.tableDatad = this.planillaDatad;
            for (let i = 0; i <= this.tableDatad.length; i++) {
              this.hidemed.push(true);
            }
            this.serviced.editdPlanillap$ = this.planillaDatad;
            this.tablesd$ = this.serviced.tables$;
            this.totald$ = this.serviced.total$;
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  pdfPlani(dataPlan){
    let vfecha = this.formatoFecha(1, '')
    let vempleado = dataPlan.Empleado;
   
    this._planillapService.getDetVoucher(dataPlan.idplan, dataPlan.idem).subscribe(
      response => {
        if(response.status == 'Success'){
          let arrayTrn = response.payroll;
          let lsincome=[], lsdeduc=[], totin=0, totded=0, totpg=0, valing='', valded='', valpg=''; this.arrPdfi=[]; this.arrPdfd=[];
          arrayTrn.map((reg)=>{
            let vtip = reg.tipo;
            let vtrans = reg.transac;
            let vvalor = parseFloat(reg.valor);

            if(vtip == 'Ingreso'){
              totin += vvalor;
              lsincome.push({trans: vtrans, valor: vvalor});
            }else{
              totded += vvalor;
              lsdeduc.push({trans: vtrans, valor: vvalor})
            }
          });
          if(lsincome.length > 0){
            this.arrPdfi = this.dataPlanilla(lsincome)
          }
          if(lsdeduc.length > 0){
            this.arrPdfd = this.dataPlanilla(lsdeduc)
          }
          if(totin > 0){
            totpg = totin - totded;
          }else{
            totpg = 0;
          }
           
          this.totalin = totin.toFixed(2);
          this.totalde = totded.toFixed(2);
          this.totalpg = totpg.toFixed(2);

          valing = 'L. ' + this.totalin;
          valded = 'L. ' + this.totalde;
          valpg = 'L. ' + this.totalpg;

          this.generaPdf(vfecha, vempleado, valing, valded, valpg)
        }
      },
      error => {
        console.log(error);
      });
  }
  dataPlanilla(data: DataPlan[]):TableRow[]{
    return data.map(row=> [row.trans, 'L. '+row.valor])
  }

  /**Generar pdf */
  generaPdf(vfecha, vempleado, totin, totded, valpg){
    var docDefinition = {
      content: [
        {
          columns: [
            {
              image:'data:image/jpeg;base64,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',
              width: 100,
			        height: 80,
              margin: [40, 10, 10, 0]
            },
            [
              {
                alignment: 'center',
                width: '*',
                text: 'FERRETERIA J & M',
                style: 'header'
              },
              {
                alignment: 'center',
                fontSize: 10,
                width: '*',
                text: 'Siguatepeque, Comayagua, Honduras',
              },
              {
                alignment: 'center',
                fontSize: 10,
                width: '*',
                text: 'Cel. 8842-4010 / 3208-2518',
              },
              {
                alignment: 'center',
                fontSize: 10,
                width: '*',
                text: 'ferrejym2@gmail.com',
              },
              {
                alignment: 'center',
                fontSize: 10,
                width: '*',
                text: '\n'+this.vnomina
              },
              {
                alignment: 'center',
                width: '*',
                text: '\nVoucher de Pago',
                style: 'subheader'
              },
              {
                alignment: 'center',
                width: '*',
                fontSize: 11,
                text: '\n Empleado: '+vempleado,
                bold: true
              }
            ]
          ]
        },
        {
          alignment: 'justify',
          columns: [
            {
              alignment: 'center',
              fontSize: 9,
              table: {
                widths: [163, 68],
                body: [
                  [{text: 'Ingresos',fillColor: '#78A9D4', bold: true}, {text: 'Valor',fillColor: '#78A9D4', bold: true}],
                  ...this.arrPdfi
                ]
              },
              margin: [0, 25, 10, 0]
            },
            {
              alignment: 'center',
              fontSize: 9,
              table: {
                widths: [163, 68],
                body: [
                  [{text: 'Deducciones',fillColor: '#78A9D4', bold: true}, {text: 'Valor',fillColor: '#78A9D4', bold: true}],
                  ...this.arrPdfd
                ]
              },
              margin: [10, 25, 0, 0],
            }
          ]
        },
        {
          columns: [
            {
              width: 360,
              fontSize:10,
              margin: [0, 30, 0, 0],
              text: 'Generada el: ' + vfecha
            },
            {
              width: 'auto',
              alignment: 'right',
              fontSize: 10,
              margin: [0, 30, 0, 0],
              text: '\nTotal Ingresos: ' + totin + '\nTotal Deducciones: ' + totded + '\nTotal a Pagar: ' + valpg
            }
          ]
        } 
      ],
      styles: {
        header: {
          fontSize: 14,
          bold: true
        },
        subheader: {
          fontSize: 12,
          bold: true
        },
        quote: {
          italics: true
        },
        small: {
          fontSize: 8
        },
        total: {
          alignment: 'center',
          fontSize: 10,
          bold: true
        }
      }
    }
    pdfMake.createPdf(docDefinition).open(); 
  }
  /**Modificar detalle de planilla de pago */
  SubmitDet(){
    this.submit = true;
    if (this.ingrdedFrGr.invalid) {
      return;
    } else {
      let vtitle = 'Se procederá a la actualización del monto'
      let btnconf = 'Si, Actualizar!' 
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
            this._planillapService.updatedt(this.token, this.ingrdedFrGr.value).subscribe(
              response => {
                if(response.status == 'Success'){
                  this.modalService.dismissAll();
                  swalWithBootstrapButtons.fire(
                    'Guardado!',
                    'El monto se modificó correctamente.!',
                    'success'
                  );
                  if(this.ningded == "Ingreso"){
                    this.ingEmployee();
                  }else{
                    this.dedEmployee();
                  }
                }
              },
              error => {
                console.log(error);
              });
          } else if (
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
  /**Listar planillas de pago con estado generada */
  getPlanillaGn(){
    this._planillapService.getPlanillasGn().subscribe(
      response => {
        if(response.status == 'Success'){
          if(response.type == 'Ok'){
            this.selectPg = response.payroll; this.vplanig=false;
          }else{
            this.vplanig=true;
          }
        }
      },
      error => {
        console.log(error);
      });
  }
  /**Generar planilla de pago */
  generarPlanillap(){
    this.submit = true; this.planigexists=false; this.emplaninoex=false; this.plaexists=false;
    if (this.planillaFrGr.invalid) {
      return;
    } else {
      this.planillaFrGr.controls.fcus_id.setValue(this.idlogusr)
      //console.log('data: ' + JSON.stringify(this.planillaFrGr.value))
      //--Text alert
      let vtitle='Se procederá a generar la nómina seleccionada.!', btnconf='Si, Generar';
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
            this._planillapService.register(this.token, this.planillaFrGr.value).subscribe(
              response => {
                if(response.status == 'Success'){
                  console.log('response: ' + JSON.stringify(response))
                  if(response.type == 'Openplani'){
                    //--Existe un periodo sin cerrar--
                    this.planigexists=true;
                  }else if(response.type == 'Emptyemp'){
                    //--No hay empleados asignados en la planilla seleccionada
                    this.emplaninoex=true;
                  }else if(response.type == 'planExists'){
                    //--Ya se genero la planilla en el periodo actual
                    this.plaexists=true;
                  }else{
                    this.emplaninoex=false; this.planigexists=false;
                    swalWithBootstrapButtons.fire(
                      'Guardado!',
                      'Se registró correctamente la transacción.!',
                      'success'
                    );
                    this.getPlanillaPago();
                  }
                }
              },
              error => {
                console.log(error);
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
  /** Listar empleados asignados a la planilla de pago seleccionada */
  lsPlanilla(){
    let idPlan = this.planillaFrGr.controls.fcpn_id.value;

    if(idPlan > 0){
      let dataPl = this.selectPg.find(({ id }) => id === idPlan);
      let idTppl = dataPl.fctn_id; this.selectEmp=[];
      
      this._empleadoService.getEmpPlanilla(idTppl).subscribe(
        response => {
          if(response.status == 'Success'){
            this.selectEmp = response.employees;

          }
        },
        error => {
          console.log(error);
        });
    }
  }
  /**Listar ingresos de un empleado en una planilla específica */
  ingEmployee(){
    let idEmp = this.planillaFrGr.controls.fcem_id.value;
    let idPlan = this.planillaFrGr.controls.fcpn_id.value;

    if(idEmp > 0 && idPlan > 0){
      let dataEm = this.selectEmp.find(({ id }) => id === idEmp);
      //this.nplanilla = dataPl.fcpn_periodo+'-'+dataPl.fctn_nombre;
      this.empname = dataEm.nombre;

      this._planillapService.getEmpIngresos(idPlan, idEmp).subscribe(
        response => {
          if(response.status == 'Success'){
            this.arrIngresos = response.payroll;
          }
        },
        error => {
          console.log(error);
        });
    }
  }
  /**Listar deducciones de un empleado en una planilla específica */
  dedEmployee(){
    let idEmp = this.planillaFrGr.controls.fcem_id.value;
    let idPlan = this.planillaFrGr.controls.fcpn_id.value;

    if(idEmp > 0 && idPlan > 0){
      let dataEm = this.selectEmp.find(({ id }) => id === idEmp);
      this.empname = dataEm.nombre;

      this._planillapService.getEmpDeduc(idPlan, idEmp).subscribe(
        response => {
          if(response.status == 'Success'){
            this.arrDeducc = response.payroll;
          }
        },
        error => {
          console.log(error);
        });
    }
  }
  /** chance tipo de planilla */
  chTipoPlan(){
    let idtp = this.planillaFrGr.controls.fctn_id.value;
    if(idtp > 0){
      let datp = this.selectTp.find(({ id }) => id === idtp);
      let frpago = datp.fpago, vperiodo='';
      let fecha = new Date();
      let vanio = fecha.getFullYear();
      let vmes = fecha.getMonth() + 1, vmesf='';
      let vmesn = fecha.getMonth(), quinc=0;
      let vdia = fecha.getDate();
      if(vdia < 16){
        quinc=1;
      }else{
        quinc=2;
      }
      let vweek = (vmesn*2) + quinc, vweekf='';
      if(vweek < 10){
        vweekf = '0' + vweek;
      }else{
        vweekf = vweek.toString();
      }
      if(vmes<10){
        vmesf = '0'+vmes;
      }else{
        vmesf = vmes.toString();
      }
      if(frpago == "Semana"){
        const numweek = DateTime.now().weekNumber
        vperiodo = vanio.toString()+numweek.toString();
      }else if(frpago == "Quincena"){
        vperiodo = vanio.toString()+vweekf;
      }else{
        vperiodo = vanio.toString()+vmesf;
      }
      let nperiodo = parseInt(vperiodo)
      this.planillaFrGr.controls.fcpn_periodo.setValue(nperiodo)
      this.planillaFrGr.controls.frecpago.setValue(frpago)
    }
  }
  /**Modificar registro de ingreso de un empleado */
  edIngresoEmp(data){
    this.ningded = "Ingreso";
    this.formd.fcdpn_id.setValue(data.id)
    this.formd.nombre.setValue(data.ningreso)
    this.formd.fcdpn_valor.setValue(data.valor)
  }
  /**Modificar registro de ingreso de un empleado */
  edDeduccEmp(data){
    this.ningded = "Deducción";
    this.nameDed = "la Deducción";
    this.formd.fcdpn_id.setValue(data.id)
    this.formd.nombre.setValue(data.ndeduc)
    this.formd.fcdpn_valor.setValue(data.valor)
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
  /**Formatear fecha*/
  formatoFecha(tp, vfecha) {
    let fecha;
    if(tp == 1){
      fecha = new Date();
    }else{
      fecha = new Date(vfecha);
    }
    let yy = fecha.getFullYear()
    let dd = fecha.getDate()
    let mm = fecha.getMonth() + 1

    let vd = dd < 10 ? '0'+dd : dd
    let vm = mm < 10 ? '0'+mm : mm
    
    let cfecha = vd +'-'+vm+'-'+yy 

    return cfecha
  }
  /**Formatear fecha para comisiones */
  formatoFechac(rfecha) {
    let fecha = new Date();
    let yy = fecha.getFullYear();
    let mm = fecha.getMonth() + 1;
    let dd = 1;

    if(rfecha == 'f'){
      dd = fecha.getDate();
    }

    let vd = dd < 10 ? '0'+dd : dd;
    let vm = mm < 10 ? '0'+mm : mm;
    
    let cfecha = yy +'-'+vm+'-'+vd;

    return cfecha
  }

  changeValue(i) {
    this.hideme[i] = !this.hideme[i];
  }
}
