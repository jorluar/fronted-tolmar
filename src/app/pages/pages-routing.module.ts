import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { DefaultComponent } from './dashboards/default/default.component';
//** Paginas del sistema  */
import { EmpleadosComponent } from './empleados/empleados.component';
import { UsuariosComponent } from './usuarios/usuarios.component';
import { AlmacenesComponent } from './almacenes/almacenes.component';
import { ProductosComponent } from './productos/productos.component';
import { ProveedoresComponent } from './proveedores/proveedores.component';
import { ClientesComponent } from './clientes/clientes.component';
import { CompanyComponent } from './company/company.component';
import { SucursalesComponent } from './sucursales/sucursales.component';
import { AsigPermisosUsrComponent } from './asig-permisos-usr/asig-permisos-usr.component';
import { PerfilesComponent } from './perfiles/perfiles.component';
import { UnidadMedidaComponent } from './unidad-medida/unidad-medida.component';
import { KardexComponent } from './kardex/kardex.component';
import { AjustesInventarioComponent } from './ajustes-inventario/ajustes-inventario.component';
import { RequisicionesComponent } from './requisiciones/requisiciones.component';
import { CotizacionCompraComponent } from './cotizacion-compra/cotizacion-compra.component';
import { OrdenCompraComponent } from './orden-compra/orden-compra.component';
import { RegistroCompraComponent } from './registro-compra/registro-compra.component';
import { RegistroVentaComponent } from './registro-venta/registro-venta.component';
import { CotizacionVentaComponent } from './cotizacion-venta/cotizacion-venta.component';
import { CobroCajaComponent } from './cobro-caja/cobro-caja.component';
import { CierreCajaComponent } from './cierre-caja/cierre-caja.component';
import { DevolucionVentaComponent } from './devolucion-venta/devolucion-venta.component';
import { DescargarPlantillasComponent } from './descargar-plantillas/descargar-plantillas.component';
import { SubirPlantillasComponent } from './subir-plantillas/subir-plantillas.component';
import { RptSecurityComponent } from './rpt-security/rpt-security.component';
import { RptPersonalComponent } from './rpt-personal/rpt-personal.component';
import { RptInventoryComponent } from './rpt-inventory/rpt-inventory.component';
import { RptShopsComponent } from './rpt-shops/rpt-shops.component';
import { RptSalesComponent } from './rpt-sales/rpt-sales.component';
import { RptBoxComponent } from './rpt-box/rpt-box.component';
import { DivisionesComponent } from './divisiones/divisiones.component';
import { CategoriasComponent } from './categorias/categorias.component';
import { PerfilUsuarioComponent } from './perfil-usuario/perfil-usuario.component';
import { DescuentoVentasComponent } from './descuento-ventas/descuento-ventas.component';
import { ControlViajesComponent } from './control-viajes/control-viajes.component';
import { VoucherPagoComponent } from './voucher-pago/voucher-pago.component';
import { ConsultaPreciosComponent } from './consulta-precios/consulta-precios.component';
import { ConfigurarPlanillaComponent } from './configurar-planilla/configurar-planilla.component';
import { GenerarPlanillaComponent } from './generar-planilla/generar-planilla.component';
import { AgregaIngDedComponent } from './agrega-ing-ded/agrega-ing-ded.component';
import { TipoPlanillaComponent } from './tipo-planilla/tipo-planilla.component';
import { ComisionComponent } from './comision/comision.component';
import { AbonosClientesComponent } from './abonos-clientes/abonos-clientes.component';
import { RptEntregaProductoComponent } from './rpt-entrega-producto/rpt-entrega-producto.component';
import { ProductosRegaliaComponent } from './productos-regalia/productos-regalia.component';
import { RegaliasComponent } from './regalias/regalias.component';
import { CuentasPagarComponent } from './cuentas-pagar/cuentas-pagar.component';
import { RptPagosClientesComponent } from './rpt-pagos-clientes/rpt-pagos-clientes.component';
import { VehiculosComponent } from './vehiculos/vehiculos.component';
import { AsistenciaComponent } from './asistencia/asistencia.component';
import {ContabilidadComponent} from './contabilidad/contabilidad.component';
import { RptContableComponent } from './rpt-contable/rpt-contable.component';
import { UserManualComponent } from './user-manual/user-manual.component';
import { RptVtaUtilComponent } from './rpt-vta-util/rpt-vta-util.component';
//** Fin paginas del sistema */

const routes: Routes = [
  { path: '', redirectTo: 'dashboard' },
  { path: 'dashboard', component: DefaultComponent },
  { path: 'dashboards', loadChildren: () => import('./dashboards/dashboards.module').then(m => m.DashboardsModule) },
  { path: 'compañia', component: CompanyComponent },
  { path: 'sucursales', component: SucursalesComponent },
  { path: 'almacenes', component: AlmacenesComponent },
  { path: 'permisos', component: AsigPermisosUsrComponent },
  { path: 'usuarios', component: UsuariosComponent },
  { path: 'perfil', component: PerfilesComponent },
  { path: 'empleados', component: EmpleadosComponent },
  { path: 'proveedores', component: ProveedoresComponent },
  { path: 'clientes', component: ClientesComponent },
  { path: 'divisiones', component: DivisionesComponent },
  { path: 'categorias', component: CategoriasComponent },
  { path: 'productos', component: ProductosComponent },
  { path: 'unidad-medida', component: UnidadMedidaComponent },
  { path: 'kardex', component: KardexComponent },
  { path: 'ajustes-inventario', component: AjustesInventarioComponent },
  { path: 'requisiones-productos', component: RequisicionesComponent },
  { path: 'unidad-medida', component: UnidadMedidaComponent },
  { path: 'kardex', component: KardexComponent },
  { path: 'ajustes-inventario', component: AjustesInventarioComponent },
  { path: 'requisiciones-producto', component: RequisicionesComponent },
  { path: 'cotizacion-compra', component: CotizacionCompraComponent },
  { path: 'orden-compra', component: OrdenCompraComponent },
  { path: 'registro-compra', component: RegistroCompraComponent },
  { path: 'cotizacion-venta', component: CotizacionVentaComponent },
  { path: 'registro-venta', component: RegistroVentaComponent },
  { path: 'cobro-caja', component: CobroCajaComponent },
  { path: 'cierre-caja', component: CierreCajaComponent },
  { path: 'devolucion-venta', component: DevolucionVentaComponent },
  { path: 'descargar-plantillas', component: DescargarPlantillasComponent },
  { path: 'subir-plantillas', component: SubirPlantillasComponent },
  { path: 'reporte_seguridad', component: RptSecurityComponent },
  { path: 'reporte_personal', component: RptPersonalComponent },
  { path: 'reporte_inventario', component: RptInventoryComponent },
  { path: 'reporte_compras', component: RptShopsComponent },
  { path: 'reporte_ventas', component: RptSalesComponent },
  { path: 'reporte_caja', component: RptBoxComponent },
  { path: 'user-profile', component: PerfilUsuarioComponent},
  { path: 'descuento-categoria', component: DescuentoVentasComponent},
  { path: 'control-viajes', component: ControlViajesComponent},
  { path: 'voucher-pago', component: VoucherPagoComponent},
  { path: 'consulta-precios', component: ConsultaPreciosComponent},
  { path: 'configuracion-planilla', component: ConfigurarPlanillaComponent},
  { path: 'generar-planilla', component: GenerarPlanillaComponent},
  { path: 'agrega-ing-ded', component: AgregaIngDedComponent},
  { path: 'tipo-planilla', component: TipoPlanillaComponent},
  { path: 'comision-ventas', component: ComisionComponent},
  { path: 'abono_clientes', component: AbonosClientesComponent},
  { path: 'entrega-productos', component: RptEntregaProductoComponent},
  { path: 'producto_regalia', component: ProductosRegaliaComponent},
  { path: 'canje_regalia', component: RegaliasComponent},
  { path: 'cuentas_por_pagar', component: CuentasPagarComponent},
  { path: 'pago_clientes', component: RptPagosClientesComponent},
  { path: 'vehiculos', component: VehiculosComponent},
  { path: 'asistencia', component: AsistenciaComponent},
  { path: 'contabilidad', component: ContabilidadComponent},
  { path: 'rpt-contable', component: RptContableComponent},
  { path: 'manual', component: UserManualComponent},
  { path: 'rpt-vta-util', component: RptVtaUtilComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PagesRoutingModule { }