<template>
  <div class="detalle-caso">
    <!-- Header con navegación -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <nav aria-label="breadcrumb">
          <ol class="breadcrumb">
            <li class="breadcrumb-item">
              <router-link to="/casos">Casos</router-link>
            </li>
            <li class="breadcrumb-item active">
              {{ esNuevo ? 'Nuevo Caso' : `Caso ${formulario.nro_orden}` }}
            </li>
          </ol>
        </nav>
        <h1 class="h3">{{ esNuevo ? 'Registro de Nueva Incautación' : 'Detalle del Caso' }}</h1>
      </div>
      <div class="btn-group">
        <button 
          @click="guardar" 
          class="btn btn-success" 
          :disabled="!formularioValido || guardando"
        >
          <span v-if="guardando" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="fas fa-save me-2"></i>
          {{ guardando ? 'Guardando...' : 'Guardar' }}
        </button>
        <button @click="cancelar" class="btn btn-outline-secondary" :disabled="guardando">
          <i class="fas fa-times me-2"></i> Cancelar
        </button>
      </div>
    </div>

    <!-- Indicador de progreso -->
    <div v-if="esNuevo" class="card mb-4">
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <span class="fw-bold">Progreso del formulario</span>
          <span class="badge" :class="progresoFormulario === 100 ? 'bg-success' : 'bg-primary'">
            {{ Math.round(progresoFormulario) }}%
          </span>
        </div>
        <div class="progress">
          <div 
            class="progress-bar" 
            :style="{ width: progresoFormulario + '%' }"
            :class="progresoFormulario === 100 ? 'bg-success' : 'bg-primary'"
          ></div>
        </div>
        <div class="d-flex justify-content-between align-items-center mt-2">
          <small class="text-muted">
            Campos obligatorios: {{ camposObligatoriosCompletos }}/{{ totalCamposObligatorios }}
          </small>
          <small v-if="totalMercancias > 0" class="text-success">
            <i class="fas fa-boxes"></i> {{ totalMercancias }} items en inventario
          </small>
        </div>
        
        <!-- Validaciones pendientes -->
        <div v-if="Object.keys(errores).length > 0" class="mt-2">
          <small class="text-danger">
            <i class="fas fa-exclamation-circle"></i>
            {{ Object.keys(errores).length }} error(es) por corregir
          </small>
        </div>
      </div>
    </div>

    <!-- Pestañas de navegación -->
    <ul class="nav nav-tabs mb-4">
      <li class="nav-item">
        <button 
          class="nav-link" 
          :class="{ active: pestanaActiva === 'general' }"
          @click="cambiarPestana('general')"
        >
          <i class="fas fa-info-circle"></i> Información General
        </button>
      </li>
      <li class="nav-item">
        <button 
          class="nav-link" 
          :class="{ active: pestanaActiva === 'consignatario' }"
          @click="cambiarPestana('consignatario')"
        >
          <i class="fas fa-user"></i> Consignatario
        </button>
      </li>
      <li class="nav-item">
        <button 
          class="nav-link" 
          :class="{ active: pestanaActiva === 'documentos' }"
          @click="cambiarPestana('documentos')"
        >
          <i class="fas fa-file-alt"></i> Documentación Legal
        </button>
      </li>
      <li class="nav-item">
        <button 
          class="nav-link" 
          :class="{ active: pestanaActiva === 'mercancia' }"
          @click="cambiarPestana('mercancia')"
        >
          <i class="fas fa-boxes"></i> Inventario
          <span v-if="totalMercancias > 0" class="badge bg-primary ms-1">{{ totalMercancias }}</span>
        </button>
      </li>
    </ul>

    <!-- Contenido de las pestañas -->
    <div class="tab-content">
      
      <!-- Pestaña: Información General -->
      <div v-show="pestanaActiva === 'general'" class="tab-pane">
        <div class="card">
          <div class="card-header">
            <h5 class="card-title mb-0">Datos de la Incautación</h5>
          </div>
          <div class="card-body">
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label">
                  Nro. Orden *
                  <button 
                    v-if="esNuevo" 
                    type="button" 
                    @click="generarNumeroOrden"
                    class="btn btn-link btn-sm p-0 ms-1"
                    title="Generar nuevo número"
                  >
                    <i class="fas fa-sync-alt"></i>
                  </button>
                </label>
                <input 
                  v-model="formulario.nro_orden" 
                  type="text" 
                  class="form-control"
                  :class="{ 'is-invalid': errores.nro_orden }"
                  :readonly="!esNuevo"
                  placeholder="INC-2024-001"
                  required
                >
                <div v-if="errores.nro_orden" class="invalid-feedback">
                  {{ errores.nro_orden }}
                </div>
              </div>
              <div class="col-md-6">
                <label class="form-label">Fecha de Incautación *</label>
                <input 
                  v-model="formulario.fecha_incautacion" 
                  type="date" 
                  class="form-control"
                  :class="{ 'is-invalid': errores.fecha_incautacion }"
                  :max="new Date().toISOString().split('T')[0]"
                  required
                >
                <div v-if="errores.fecha_incautacion" class="invalid-feedback">
                  {{ errores.fecha_incautacion }}
                </div>
              </div>
              <div class="col-md-6">
                <label class="form-label">Acta de Incautación *</label>
                <input 
                  v-model="formulario.acta_incaut" 
                  type="text" 
                  class="form-control"
                  :class="{ 'is-invalid': errores.acta_incaut }"
                  placeholder="ACTA-001-2024"
                  required
                >
                <div v-if="errores.acta_incaut" class="invalid-feedback">
                  {{ errores.acta_incaut }}
                </div>
              </div>
              <div class="col-md-6">
                <label class="form-label">Patente del Vehículo</label>
                <input 
                  v-model="formulario.patente" 
                  type="text" 
                  class="form-control"
                  :class="{ 'is-invalid': errores.patente }"
                  placeholder="ABC-1234"
                  style="text-transform: uppercase"
                >
                <div v-if="errores.patente" class="invalid-feedback">
                  {{ errores.patente }}
                </div>
              </div>
              <div class="col-md-6">
                <label class="form-label">Lugar de Incautación *</label>
                <input 
                  v-model="formulario.lugar_incautacion" 
                  type="text" 
                  class="form-control"
                  placeholder="Ubicación específica donde se realizó la incautación"
                  required
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">Puerto de Entrada</label>
                <select v-model="formulario.puerto_entrada" class="form-select">
                  <option value="">Seleccionar...</option>
                  <option value="Valparaíso">Valparaíso</option>
                  <option value="San Antonio">San Antonio</option>
                  <option value="Los Andes">Los Andes</option>
                  <option value="Chacalluta">Chacalluta</option>
                  <option value="Antofagasta">Antofagasta</option>
                  <option value="Iquique">Iquique</option>
                  <option value="Arturo Merino Benítez">Aeropuerto AMB</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label">Aduana de Control</label>
                <input 
                  v-model="formulario.aduana_control" 
                  type="text" 
                  class="form-control"
                  placeholder="Aduana responsable del control"
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">Funcionario Responsable</label>
                <input 
                  v-model="formulario.funcionario_responsable" 
                  type="text" 
                  class="form-control"
                  placeholder="Nombre del funcionario que realizó la incautación"
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">Valor Total Estimado (CLP)</label>
                <input 
                  v-model.number="formulario.valor_total_estimado" 
                  type="number" 
                  class="form-control"
                  placeholder="0"
                  min="0"
                >
              </div>
              <div class="col-md-12">
                <label class="form-label">Motivo de Incautación</label>
                <textarea 
                  v-model="formulario.motivo_incautacion" 
                  class="form-control" 
                  rows="2"
                  placeholder="Descripción del motivo que originó la incautación..."
                  maxlength="300"
                ></textarea>
                <div class="form-text">
                  {{ formulario.motivo_incautacion?.length || 0 }}/300 caracteres
                </div>
              </div>
              <div class="col-md-12">
                <label class="form-label">Observaciones Generales</label>
                <textarea 
                  v-model="formulario.observaciones" 
                  class="form-control" 
                  rows="3"
                  placeholder="Detalles adicionales de la incautación..."
                  maxlength="500"
                ></textarea>
                <div class="form-text">
                  {{ formulario.observaciones.length }}/500 caracteres
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Pestaña: Consignatario -->
      <div v-show="pestanaActiva === 'consignatario'" class="tab-pane">
        <div class="card">
          <div class="card-header">
            <h5 class="card-title mb-0">Información del Consignatario</h5>
          </div>
          <div class="card-body">
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label">Nombre/Razón Social *</label>
                <input 
                  v-model="formulario.consignatario_nombre" 
                  type="text" 
                  class="form-control"
                  :class="{ 'is-invalid': errores.consignatario_nombre }"
                  placeholder="Nombre completo o razón social"
                  required
                >
                <div v-if="errores.consignatario_nombre" class="invalid-feedback">
                  {{ errores.consignatario_nombre }}
                </div>
              </div>
              <div class="col-md-6">
                <label class="form-label">RUT/DNI *</label>
                <input 
                  v-model="formulario.consignatario_rut_dni" 
                  type="text" 
                  class="form-control"
                  :class="{ 'is-invalid': errores.consignatario_rut_dni }"
                  placeholder="12345678-9"
                  required
                >
                <div v-if="errores.consignatario_rut_dni" class="invalid-feedback">
                  {{ errores.consignatario_rut_dni }}
                </div>
              </div>
              <div class="col-md-12">
                <label class="form-label">Dirección</label>
                <input 
                  v-model="formulario.consignatario_direccion" 
                  type="text" 
                  class="form-control"
                  placeholder="Dirección completa"
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">Teléfono</label>
                <input 
                  v-model="formulario.consignatario_telefono" 
                  type="tel" 
                  class="form-control"
                  placeholder="+56912345678"
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">Email</label>
                <input 
                  v-model="formulario.consignatario_email" 
                  type="email" 
                  class="form-control"
                  :class="{ 'is-invalid': errores.consignatario_email }"
                  placeholder="correo@ejemplo.com"
                >
                <div v-if="errores.consignatario_email" class="invalid-feedback">
                  {{ errores.consignatario_email }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Información del Transportista -->
        <div class="card mt-3">
          <div class="card-header">
            <h5 class="card-title mb-0">Información del Transportista</h5>
          </div>
          <div class="card-body">
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label">Nombre/Razón Social</label>
                <input 
                  v-model="formulario.transportista_nombre" 
                  type="text" 
                  class="form-control"
                  placeholder="Nombre del transportista"
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">RUT/DNI</label>
                <input 
                  v-model="formulario.transportista_rut_dni" 
                  type="text" 
                  class="form-control"
                  placeholder="12345678-9"
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">Licencia de Conducir</label>
                <input 
                  v-model="formulario.transportista_licencia" 
                  type="text" 
                  class="form-control"
                  placeholder="Número de licencia"
                >
              </div>
            </div>
          </div>
        </div>

        <!-- Información del Vehículo -->
        <div class="card mt-3">
          <div class="card-header">
            <h5 class="card-title mb-0">Información del Vehículo</h5>
          </div>
          <div class="card-body">
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label">Tipo de Vehículo</label>
                <select v-model="formulario.vehiculo_tipo" class="form-select">
                  <option value="">Seleccionar...</option>
                  <option value="Camión">Camión</option>
                  <option value="Camioneta">Camioneta</option>
                  <option value="Automóvil">Automóvil</option>
                  <option value="Furgón">Furgón</option>
                  <option value="Contenedor">Contenedor</option>
                  <option value="Otros">Otros</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label">Marca</label>
                <input 
                  v-model="formulario.vehiculo_marca" 
                  type="text" 
                  class="form-control"
                  placeholder="Marca del vehículo"
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">Modelo</label>
                <input 
                  v-model="formulario.vehiculo_modelo" 
                  type="text" 
                  class="form-control"
                  placeholder="Modelo del vehículo"
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">Año</label>
                <input 
                  v-model="formulario.vehiculo_año" 
                  type="number" 
                  class="form-control"
                  placeholder="2024"
                  min="1900"
                  max="2030"
                >
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Pestaña: Documentación Legal -->
      <div v-show="pestanaActiva === 'documentos'" class="tab-pane">
        <div class="card">
          <div class="card-header">
            <h5 class="card-title mb-0">Documentos y Procedimientos Legales</h5>
          </div>
          <div class="card-body">
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label">Fecha de Notificación</label>
                <input 
                  v-model="formulario.fecha_notificacion" 
                  type="date" 
                  class="form-control"
                  :min="formulario.fecha_incautacion"
                >
                <small class="form-text text-muted">
                  Debe ser posterior a la fecha de incautación
                </small>
              </div>
              <div class="col-md-6">
                <label class="form-label">Número de Expediente</label>
                <input 
                  v-model="formulario.numero_expediente" 
                  type="text" 
                  class="form-control"
                  placeholder="EXP-2024-001"
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">Tipo de Infracción</label>
                <select v-model="formulario.tipo_infraccion" class="form-select">
                  <option value="">Seleccionar...</option>
                  <option value="contrabando">Contrabando</option>
                  <option value="subfacturacion">Subfacturación</option>
                  <option value="documentacion_falsa">Documentación Falsa</option>
                  <option value="mercancia_prohibida">Mercancía Prohibida</option>
                  <option value="evasion_tributaria">Evasión Tributaria</option>
                  <option value="otros">Otros</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label">Estado del Proceso</label>
                <select v-model="formulario.estado_proceso" class="form-select">
                  <option value="iniciado">Iniciado</option>
                  <option value="en_tramite">En Trámite</option>
                  <option value="investigacion">En Investigación</option>
                  <option value="resuelto">Resuelto</option>
                  <option value="apelado">Apelado</option>
                  <option value="archivado">Archivado</option>
                </select>
              </div>
              <div class="col-md-12">
                <label class="form-label">Documentos Presentados</label>
                <textarea 
                  v-model="formulario.documentos_presentados" 
                  class="form-control" 
                  rows="2"
                  placeholder="Listado de documentos presentados por el consignatario..."
                  maxlength="300"
                ></textarea>
                <div class="form-text">
                  {{ formulario.documentos_presentados?.length || 0 }}/300 caracteres
                </div>
              </div>
              <div class="col-md-12">
                <label class="form-label">Testigos</label>
                <textarea 
                  v-model="formulario.testigos" 
                  class="form-control" 
                  rows="2"
                  placeholder="Nombre y datos de testigos presentes durante la incautación..."
                  maxlength="300"
                ></textarea>
                <div class="form-text">
                  {{ formulario.testigos?.length || 0 }}/300 caracteres
                </div>
              </div>
              <div class="col-md-12">
                <label class="form-label">Documentos Adjuntos</label>
                <div class="input-group">
                  <input 
                    type="file" 
                    class="form-control" 
                    multiple 
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    @change="manejarArchivos"
                  >
                  <button class="btn btn-outline-secondary" type="button" @click="subirArchivos">
                    <i class="fas fa-upload"></i> Subir
                  </button>
                </div>
                <small class="form-text text-muted">
                  Formatos permitidos: PDF, DOC, DOCX, JPG, PNG. Tamaño máximo: 10MB por archivo.
                </small>
                
                <!-- Lista de archivos subidos -->
                <div v-if="archivosSubidos.length > 0" class="mt-3">
                  <h6>Archivos adjuntos:</h6>
                  <div class="list-group">
                    <div 
                      v-for="(archivo, index) in archivosSubidos" 
                      :key="index"
                      class="list-group-item d-flex justify-content-between align-items-center"
                    >
                      <div>
                        <i class="fas fa-file me-2"></i>
                        {{ archivo.nombre }}
                        <small class="text-muted ms-2">({{ formatearTamano(archivo.tamano) }})</small>
                      </div>
                      <button 
                        @click="eliminarArchivo(index)"
                        class="btn btn-outline-danger btn-sm"
                        type="button"
                      >
                        <i class="fas fa-trash"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Pestaña: Inventario -->
      <div v-show="pestanaActiva === 'mercancia'" class="tab-pane">
        <div v-if="esNuevo" class="alert alert-warning">
          <i class="fas fa-exclamation-triangle me-2"></i>
          <strong>Inventario de Mercancías</strong>
          <p class="mb-0 mt-1">
            Agregue las mercancías incautadas. Puede continuar editando después de guardar el caso.
          </p>
        </div>
        
        <!-- Componente de inventario -->
        <InventarioMercancia 
          :nro-orden="formulario.nro_orden"
          @actualizar-total="actualizarTotalMercancias"
        />
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import InventarioMercancia from '../components/InventarioMercancia.vue'

const route = useRoute()
const router = useRouter()

// Estado reactivo
const pestanaActiva = ref('general')
const totalMercancias = ref(0)
const guardando = ref(false)
const errores = ref<Record<string, string>>({})
const archivosSubidos = ref<Array<{nombre: string, tamano: number, tipo: string, fechaSubida: string}>>([])
const archivosSeleccionados = ref<FileList | null>(null)

const formulario = ref({
  nro_orden: '',
  fecha_incautacion: '',
  acta_incaut: '',
  patente: '',
  observaciones: '',
  
  // Información del consignatario
  consignatario_nombre: '',
  consignatario_rut_dni: '',
  consignatario_direccion: '',
  consignatario_telefono: '',
  consignatario_email: '',
  
  // Información del transportista
  transportista_nombre: '',
  transportista_rut_dni: '',
  transportista_licencia: '',
  
  // Información del vehículo
  vehiculo_tipo: '',
  vehiculo_marca: '',
  vehiculo_modelo: '',
  vehiculo_año: '',
  
  // Información de ubicación
  lugar_incautacion: '',
  puerto_entrada: '',
  aduana_control: '',
  
  // Documentación legal
  fecha_notificacion: '',
  numero_expediente: '',
  tipo_infraccion: '',
  estado_proceso: 'iniciado',
  motivo_incautacion: '',
  valor_total_estimado: 0,
  
  // Información adicional
  funcionario_responsable: '',
  testigos: '',
  documentos_presentados: ''
})

// Computed properties
const esNuevo = computed(() => route.params.id === 'nuevo')

const formularioValido = computed(() => {
  const camposBasicosCompletos = formulario.value.nro_orden.trim() && 
         formulario.value.fecha_incautacion && 
         formulario.value.acta_incaut.trim() &&
         formulario.value.lugar_incautacion.trim() &&
         formulario.value.consignatario_nombre.trim() &&
         formulario.value.consignatario_rut_dni.trim()
  
  return camposBasicosCompletos && Object.keys(errores.value).length === 0
})

const camposObligatoriosCompletos = computed(() => {
  let completados = 0
  if (formulario.value.nro_orden.trim()) completados++
  if (formulario.value.fecha_incautacion) completados++
  if (formulario.value.acta_incaut.trim()) completados++
  if (formulario.value.lugar_incautacion.trim()) completados++
  if (formulario.value.consignatario_nombre.trim()) completados++
  if (formulario.value.consignatario_rut_dni.trim()) completados++
  return completados
})

const totalCamposObligatorios = 6

const progresoFormulario = computed(() => {
  return (camposObligatoriosCompletos.value / totalCamposObligatorios) * 100
})

// Métodos de validación
const validarCampo = (campo: string, valor: string) => {
  const nuevosErrores = { ...errores.value }
  
  switch (campo) {
    case 'nro_orden':
      if (!valor.trim()) {
        nuevosErrores.nro_orden = 'El número de orden es obligatorio'
      } else if (!/^INC-\d{4}-\d{3}$/.test(valor)) {
        nuevosErrores.nro_orden = 'Formato inválido. Ej: INC-2024-001'
      } else {
        delete nuevosErrores.nro_orden
      }
      break
      
    case 'consignatario_rut_dni':
      if (!valor.trim()) {
        nuevosErrores.consignatario_rut_dni = 'El RUT/DNI es obligatorio'
      } else if (!/^[\d]{7,8}-[\dkK]$/.test(valor)) {
        nuevosErrores.consignatario_rut_dni = 'Formato inválido. Ej: 12345678-9'
      } else {
        delete nuevosErrores.consignatario_rut_dni
      }
      break
      
    case 'consignatario_email':
      if (valor && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) {
        nuevosErrores.consignatario_email = 'Email inválido'
      } else {
        delete nuevosErrores.consignatario_email
      }
      break
      
    case 'patente':
      if (valor && !/^[A-Z]{2,4}-\d{2,4}$/.test(valor.toUpperCase())) {
        nuevosErrores.patente = 'Formato inválido. Ej: ABC-1234'
      } else {
        delete nuevosErrores.patente
      }
      break
      
    default:
      if (!valor.trim()) {
        nuevosErrores[campo] = 'Este campo es obligatorio'
      } else {
        delete nuevosErrores[campo]
      }
  }
  
  errores.value = nuevosErrores
}

const validarFormulario = () => {
  // Validar campos obligatorios
  validarCampo('nro_orden', formulario.value.nro_orden)
  validarCampo('fecha_incautacion', formulario.value.fecha_incautacion)
  validarCampo('acta_incaut', formulario.value.acta_incaut)
  validarCampo('lugar_incautacion', formulario.value.lugar_incautacion)
  validarCampo('consignatario_nombre', formulario.value.consignatario_nombre)
  validarCampo('consignatario_rut_dni', formulario.value.consignatario_rut_dni)
  
  // Validar campos opcionales con formato
  if (formulario.value.consignatario_email) {
    validarCampo('consignatario_email', formulario.value.consignatario_email)
  }
  if (formulario.value.patente) {
    validarCampo('patente', formulario.value.patente)
  }
  
  return Object.keys(errores.value).length === 0
}

const generarNumeroOrden = () => {
  const año = new Date().getFullYear()
  const numero = Math.floor(Math.random() * 900) + 100 // 100-999
  formulario.value.nro_orden = `INC-${año}-${numero.toString().padStart(3, '0')}`
}

// Métodos
const cambiarPestana = (nuevaPestana: string) => {
  pestanaActiva.value = nuevaPestana
}

const guardar = async () => {
  if (!validarFormulario()) {
    // Cambiar a la primera pestaña que tiene errores
    if (errores.value.nro_orden || errores.value.fecha_incautacion || errores.value.acta_incaut) {
      pestanaActiva.value = 'general'
    } else if (errores.value.consignatario_nombre || errores.value.consignatario_rut_dni || errores.value.consignatario_email) {
      pestanaActiva.value = 'consignatario'
    }
    
    alert('Por favor corrija los errores en el formulario antes de guardar')
    return
  }

  guardando.value = true
  
  try {
    // Aquí iría la lógica para guardar en la API
    await new Promise(resolve => setTimeout(resolve, 1000)) // Simular llamada API
    
    console.log('Guardando caso:', formulario.value)
    
    if (esNuevo.value) {
      alert('Caso creado exitosamente')
      router.push(`/casos/${formulario.value.nro_orden}`)
    } else {
      alert('Caso actualizado exitosamente')
    }
  } catch (error) {
    alert('Error al guardar el caso. Por favor intente nuevamente.')
    console.error(error)
  } finally {
    guardando.value = false
  }
}

const cancelar = () => {
  if (confirm('¿Está seguro de cancelar? Se perderán los cambios no guardados.')) {
    router.push('/casos')
  }
}

const cargarCaso = async (nroOrden: string) => {
  try {
    // Aquí iría la lógica para cargar desde la API
    // Datos de ejemplo
    formulario.value = {
      nro_orden: nroOrden,
      fecha_incautacion: '2024-10-01',
      acta_incaut: 'ACTA-001-2024',
      patente: 'ABC-1234',
      observaciones: 'Incautación en puesto fronterizo por documentación irregular',
      
      // Información del consignatario
      consignatario_nombre: 'EMPRESA IMPORTADORA SA',
      consignatario_rut_dni: '12345678-9',
      consignatario_direccion: 'Av. Principal 123, Santiago',
      consignatario_telefono: '+56912345678',
      consignatario_email: 'contacto@empresa.com',
      
      // Información del transportista
      transportista_nombre: 'TRANSPORTES ANDINO LTDA',
      transportista_rut_dni: '87654321-K',
      transportista_licencia: 'A-123456',
      
      // Información del vehículo
      vehiculo_tipo: 'Camión',
      vehiculo_marca: 'Mercedes-Benz',
      vehiculo_modelo: 'Atego 1725',
      vehiculo_año: '2020',
      
      // Información de ubicación
      lugar_incautacion: 'Paso Los Libertadores, Km 142',
      puerto_entrada: 'Los Andes',
      aduana_control: 'Aduana Los Andes',
      
      // Documentación legal
      fecha_notificacion: '2024-10-02',
      numero_expediente: 'EXP-2024-001',
      tipo_infraccion: 'contrabando',
      estado_proceso: 'en_tramite',
      motivo_incautacion: 'Subfacturación de mercancías',
      valor_total_estimado: 2500000,
      
      // Información adicional
      funcionario_responsable: 'Inspector Juan Pérez',
      testigos: 'Cabo Mario González, Sargento Ana López',
      documentos_presentados: 'Factura comercial, conocimiento de embarque'
    }
  } catch (error) {
    console.error('Error al cargar el caso:', error)
    alert('Error al cargar los datos del caso')
  }
}

const actualizarTotalMercancias = (total: number) => {
  totalMercancias.value = total
}

// Funciones para manejo de archivos
const manejarArchivos = (event: Event) => {
  const input = event.target as HTMLInputElement
  archivosSeleccionados.value = input.files
}

const subirArchivos = () => {
  if (!archivosSeleccionados.value || archivosSeleccionados.value.length === 0) {
    alert('Seleccione al menos un archivo')
    return
  }

  // Validar tamaño y tipo de archivos
  for (let i = 0; i < archivosSeleccionados.value.length; i++) {
    const archivo = archivosSeleccionados.value[i]
    
    if (!archivo) continue
    
    // Validar tamaño (10MB máximo)
    if (archivo.size > 10 * 1024 * 1024) {
      alert(`El archivo ${archivo.name} es demasiado grande. Tamaño máximo: 10MB`)
      return
    }
    
    // Validar tipo
    const tiposPermitidos = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/jpg',
      'image/png'
    ]
    
    if (!tiposPermitidos.includes(archivo.type)) {
      alert(`El archivo ${archivo.name} no tiene un formato válido`)
      return
    }
  }

  // Simular subida de archivos
  Array.from(archivosSeleccionados.value).forEach(archivo => {
    archivosSubidos.value.push({
      nombre: archivo.name,
      tamano: archivo.size,
      tipo: archivo.type,
      fechaSubida: new Date().toISOString()
    })
  })

  // Limpiar input
  const input = document.querySelector('input[type="file"]') as HTMLInputElement
  if (input) input.value = ''
  archivosSeleccionados.value = null

  alert('Archivos subidos exitosamente')
}

const eliminarArchivo = (index: number) => {
  if (confirm('¿Está seguro de eliminar este archivo?')) {
    archivosSubidos.value.splice(index, 1)
  }
}

const formatearTamano = (bytes: number) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Lifecycle
onMounted(() => {
  if (!esNuevo.value && route.params.id) {
    cargarCaso(route.params.id as string)
  } else {
    // Para casos nuevos, establecer fecha actual y generar número de orden
    formulario.value.fecha_incautacion = new Date().toISOString().split('T')[0] || ''
    generarNumeroOrden()
  }
})

// Watchers para validación en tiempo real
watch(() => formulario.value.nro_orden, (valor) => {
  if (valor) validarCampo('nro_orden', valor)
})

watch(() => formulario.value.consignatario_rut_dni, (valor) => {
  if (valor) validarCampo('consignatario_rut_dni', valor)
})

watch(() => formulario.value.consignatario_email, (valor) => {
  if (valor) validarCampo('consignatario_email', valor)
})

watch(() => formulario.value.patente, (valor) => {
  if (valor) validarCampo('patente', valor)
})
</script>

<style scoped>
.detalle-caso {
  padding: 1rem;
}

.nav-tabs .nav-link {
  border: 1px solid transparent;
  border-bottom: none;
  transition: all 0.2s ease;
}

.nav-tabs .nav-link:hover {
  border-color: #e9ecef #e9ecef #dee2e6;
  background-color: #f8f9fa;
}

.nav-tabs .nav-link.active {
  background-color: white;
  border-color: #dee2e6 #dee2e6 white;
  font-weight: 600;
}

.tab-content {
  border: 1px solid #dee2e6;
  border-top: none;
  padding: 1.5rem;
  background-color: white;
  border-radius: 0 0 0.375rem 0.375rem;
}

.card {
  box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
  border: 1px solid rgba(0, 0, 0, 0.125);
}

.form-label {
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: #495057;
}

.form-control:focus,
.form-select:focus {
  border-color: #007bff;
  box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
}

.is-invalid {
  border-color: #dc3545;
}

.invalid-feedback {
  display: block;
  width: 100%;
  margin-top: 0.25rem;
  font-size: 0.875rem;
  color: #dc3545;
}

.badge {
  font-size: 0.75em;
}

.breadcrumb {
  margin-bottom: 0.5rem;
}

.btn-group .btn {
  margin-left: 0.25rem;
}

.progress {
  height: 8px;
  border-radius: 4px;
}

.progress-bar {
  transition: width 0.3s ease;
}

.list-group-item {
  border: 1px solid rgba(0, 0, 0, 0.125);
}

.spinner-border-sm {
  width: 1rem;
  height: 1rem;
}

/* Animaciones */
.tab-pane {
  animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Responsive */
@media (max-width: 768px) {
  .detalle-caso {
    padding: 0.5rem;
  }
  
  .btn-group {
    flex-direction: column;
    width: 100%;
  }
  
  .btn-group .btn {
    margin: 0.25rem 0;
    width: 100%;
  }
  
  .nav-tabs {
    flex-wrap: wrap;
  }
  
  .nav-tabs .nav-link {
    font-size: 0.875rem;
  }
}

/* Estados de validación mejorados */
.form-control.is-valid,
.form-select.is-valid {
  border-color: #198754;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'%3e%3cpath fill='%23198754' d='m2.3 6.73.5-.5 1.5 1.5L7.5 4.5l.5.5L4.8 8 2.3 5.5z'/%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right calc(0.375em + 0.1875rem) center;
  background-size: calc(0.75em + 0.375rem) calc(0.75em + 0.375rem);
}

.form-control.is-valid:focus,
.form-select.is-valid:focus {
  border-color: #198754;
  box-shadow: 0 0 0 0.2rem rgba(25, 135, 84, 0.25);
}
</style>