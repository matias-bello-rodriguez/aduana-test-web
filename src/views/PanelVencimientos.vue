<template>
  <div class="panel-vencimientos">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3">Panel de Vencimientos y Disposición</h1>
        <p class="text-muted mb-0">Análisis de mercancías próximas a vencer y gestión de disposición final</p>
      </div>
      <div class="btn-group">
        <button @click="exportarReporte" class="btn btn-outline-primary">
          <i class="fas fa-download"></i> Exportar
        </button>
        <button @click="actualizarDatos" class="btn btn-primary">
          <i class="fas fa-sync"></i> Actualizar
        </button>
      </div>
    </div>

    <!-- Tarjetas de resumen -->
    <div class="row mb-4">
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card text-center bg-danger text-white">
          <div class="card-body">
            <i class="fas fa-exclamation-triangle fa-2x mb-2"></i>
            <h4 class="card-title">{{ resumen.vencidos }}</h4>
            <p class="card-text">Vencidos</p>
          </div>
        </div>
      </div>
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card text-center bg-warning text-dark">
          <div class="card-body">
            <i class="fas fa-clock fa-2x mb-2"></i>
            <h4 class="card-title">{{ resumen.proximosVencer }}</h4>
            <p class="card-text">Próximos a Vencer</p>
          </div>
        </div>
      </div>
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card text-center bg-info text-white">
          <div class="card-body">
            <i class="fas fa-hand-holding-heart fa-2x mb-2"></i>
            <h4 class="card-title">{{ resumen.paradonacion }}</h4>
            <p class="card-text">Para Donación</p>
          </div>
        </div>
      </div>
      <div class="col-lg-3 col-md-6 mb-3">
        <div class="card text-center bg-success text-white">
          <div class="card-body">
            <i class="fas fa-check-circle fa-2x mb-2"></i>
            <h4 class="card-title">{{ resumen.procesados }}</h4>
            <p class="card-text">Procesados</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Filtros y búsqueda -->
    <div class="card mb-4">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-3">
            <label class="form-label">Estado de Vencimiento</label>
            <select v-model="filtros.estadoVencimiento" class="form-select">
              <option value="">Todos</option>
              <option value="vencido">Vencidos</option>
              <option value="proximo">Próximos a Vencer (30 días)</option>
              <option value="vigente">Vigentes</option>
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label">Propuesta de Disposición</label>
            <select v-model="filtros.disposicion" class="form-select">
              <option value="">Todas</option>
              <option value="donacion">Donación</option>
              <option value="destruccion">Destrucción</option>
              <option value="remate">Remate</option>
              <option value="devolucion">Devolución</option>
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label">Valor Mínimo</label>
            <input 
              v-model.number="filtros.valorMinimo" 
              type="number" 
              class="form-control"
              placeholder="0"
            >
          </div>
          <div class="col-md-3">
            <label class="form-label">Buscar</label>
            <input 
              v-model="filtros.busqueda" 
              type="text" 
              class="form-control"
              placeholder="Descripción, caso..."
            >
          </div>
        </div>
      </div>
    </div>

    <!-- Gráfico de análisis temporal -->
    <div class="row mb-4">
      <div class="col-lg-8">
        <div class="card">
          <div class="card-header">
            <h5 class="card-title mb-0">
              <i class="fas fa-chart-line"></i> Análisis de Vencimientos por Mes
            </h5>
          </div>
          <div class="card-body">
            <canvas ref="chartCanvas" height="200"></canvas>
          </div>
        </div>
      </div>
      <div class="col-lg-4">
        <div class="card">
          <div class="card-header">
            <h5 class="card-title mb-0">
              <i class="fas fa-chart-pie"></i> Distribución por Tipo
            </h5>
          </div>
          <div class="card-body">
            <div v-for="tipo in tiposDistribucion" :key="tipo.nombre" class="d-flex justify-content-between mb-2">
              <span>{{ tipo.nombre }}</span>
              <span class="fw-bold">{{ tipo.cantidad }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tabla de mercancías -->
    <div class="card">
      <div class="card-header d-flex justify-content-between align-items-center">
        <h5 class="card-title mb-0">
          <i class="fas fa-list"></i> Mercancías para Disposición
        </h5>
        <div class="btn-group btn-group-sm">
          <button 
            @click="seleccionarTodos" 
            class="btn btn-outline-primary"
          >
            Seleccionar Todos
          </button>
          <button 
            @click="procesarSeleccionados" 
            class="btn btn-primary"
            :disabled="mercanciaSeleccionada.length === 0"
          >
            Procesar Seleccionados ({{ mercanciaSeleccionada.length }})
          </button>
        </div>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-dark">
              <tr>
                <th style="width: 50px;">
                  <input 
                    type="checkbox" 
                    @change="toggleTodos"
                    :checked="todosSeleccionados"
                    class="form-check-input"
                  >
                </th>
                <th>Caso</th>
                <th>Descripción</th>
                <th>Cantidad</th>
                <th>Valor Total</th>
                <th>Fecha Vencimiento</th>
                <th>Días para Vencer</th>
                <th>Estado</th>
                <th>Propuesta</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in mercanciaFiltrada" :key="item.id">
                <td>
                  <input 
                    type="checkbox" 
                    v-model="mercanciaSeleccionada"
                    :value="item.id"
                    class="form-check-input"
                  >
                </td>
                <td>
                  <router-link :to="`/casos/${item.nro_orden}`" class="text-decoration-none">
                    {{ item.nro_orden }}
                  </router-link>
                </td>
                <td>
                  <div>
                    <strong>{{ item.descripcion }}</strong>
                    <div v-if="item.marca" class="text-muted small">{{ item.marca }}</div>
                  </div>
                </td>
                <td>{{ formatearNumero(item.cantidad) }} {{ item.unidad }}</td>
                <td>{{ formatearMoneda(item.valor_total) }}</td>
                <td>
                  <span v-if="item.fecha_vencimiento">
                    {{ formatearFecha(item.fecha_vencimiento) }}
                  </span>
                  <span v-else class="text-muted">Sin vencimiento</span>
                </td>
                <td>
                  <span v-if="item.dias_para_vencer !== null" :class="getDiasVencerClass(item.dias_para_vencer)">
                    {{ item.dias_para_vencer }} días
                  </span>
                  <span v-else class="text-muted">N/A</span>
                </td>
                <td>
                  <span :class="getEstadoClass(item.estado_mercancia)">
                    {{ item.estado_mercancia }}
                  </span>
                </td>
                <td>
                  <select 
                    v-model="item.propuesta_disposicion" 
                    @change="actualizarPropuesta(item)"
                    class="form-select form-select-sm"
                  >
                    <option value="">Sin definir</option>
                    <option value="donacion">Donación</option>
                    <option value="destruccion">Destrucción</option>
                    <option value="remate">Remate</option>
                    <option value="devolucion">Devolución</option>
                  </select>
                </td>
                <td>
                  <div class="btn-group btn-group-sm">
                    <button 
                      @click="verDetalleMercancia(item)" 
                      class="btn btn-outline-info"
                      title="Ver detalle"
                    >
                      <i class="fas fa-eye"></i>
                    </button>
                    <button 
                      @click="programarDisposicion(item)" 
                      class="btn btn-outline-success"
                      title="Programar disposición"
                    >
                      <i class="fas fa-calendar-plus"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal de programación de disposición -->
    <div 
      v-if="modalDisposicion.visible" 
      class="modal fade show d-block" 
      tabindex="-1"
      style="background-color: rgba(0,0,0,0.5);"
    >
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Programar Disposición</h5>
            <button 
              type="button" 
              class="btn-close" 
              @click="cerrarModalDisposicion"
            ></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">Tipo de Disposición</label>
              <select v-model="modalDisposicion.tipo" class="form-select">
                <option value="donacion">Donación</option>
                <option value="destruccion">Destrucción</option>
                <option value="remate">Remate</option>
                <option value="devolucion">Devolución</option>
              </select>
            </div>
            <div class="mb-3">
              <label class="form-label">Fecha Programada</label>
              <input 
                v-model="modalDisposicion.fecha" 
                type="date" 
                class="form-control"
                :min="fechaMinima"
              >
            </div>
            <div class="mb-3">
              <label class="form-label">Observaciones</label>
              <textarea 
                v-model="modalDisposicion.observaciones" 
                class="form-control" 
                rows="3"
                placeholder="Detalles adicionales sobre la disposición..."
              ></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button 
              type="button" 
              class="btn btn-secondary" 
              @click="cerrarModalDisposicion"
            >
              Cancelar
            </button>
            <button 
              type="button" 
              class="btn btn-primary" 
              @click="confirmarDisposicion"
            >
              Programar Disposición
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

// Estado reactivo
const mercancia = ref([])
const mercanciaSeleccionada = ref([])
const filtros = ref({
  estadoVencimiento: '',
  disposicion: '',
  valorMinimo: null,
  busqueda: ''
})

const modalDisposicion = ref({
  visible: false,
  item: null,
  tipo: 'donacion',
  fecha: '',
  observaciones: ''
})

// Datos de ejemplo
const mercanciaEjemplo = [
  {
    id: 1,
    nro_orden: 'INC-2024-001',
    descripcion: 'Medicamentos sin registro sanitario',
    marca: 'Laboratorio XYZ',
    cantidad: 100,
    unidad: 'unidades',
    valor_total: 120000,
    fecha_vencimiento: '2024-11-15',
    dias_para_vencer: 32,
    estado_mercancia: 'regular',
    propuesta_disposicion: 'destruccion'
  },
  {
    id: 2,
    nro_orden: 'INC-2024-001',
    descripcion: 'Cigarrillos marca XX',
    marca: 'Marlboro',
    cantidad: 500,
    unidad: 'cajas',
    valor_total: 2500000,
    fecha_vencimiento: '2025-06-30',
    dias_para_vencer: 258,
    estado_mercancia: 'bueno',
    propuesta_disposicion: 'donacion'
  },
  {
    id: 3,
    nro_orden: 'INC-2024-002',
    descripcion: 'Alimentos enlatados vencidos',
    marca: 'Conservas del Sur',
    cantidad: 200,
    unidad: 'latas',
    valor_total: 80000,
    fecha_vencimiento: '2024-10-01',
    dias_para_vencer: -13,
    estado_mercancia: 'vencido',
    propuesta_disposicion: 'destruccion'
  }
]

// Computed properties
const resumen = computed(() => {
  const vencidos = mercancia.value.filter(item => item.dias_para_vencer < 0).length
  const proximosVencer = mercancia.value.filter(item => item.dias_para_vencer >= 0 && item.dias_para_vencer <= 30).length
  const paradonacion = mercancia.value.filter(item => item.propuesta_disposicion === 'donacion').length
  const procesados = mercancia.value.filter(item => item.estado_proceso === 'procesado').length

  return { vencidos, proximosVencer, paradonacion, procesados }
})

const mercanciaFiltrada = computed(() => {
  return mercancia.value.filter(item => {
    // Filtro por estado de vencimiento
    if (filtros.value.estadoVencimiento) {
      if (filtros.value.estadoVencimiento === 'vencido' && item.dias_para_vencer >= 0) return false
      if (filtros.value.estadoVencimiento === 'proximo' && (item.dias_para_vencer < 0 || item.dias_para_vencer > 30)) return false
      if (filtros.value.estadoVencimiento === 'vigente' && item.dias_para_vencer <= 30) return false
    }

    // Filtro por disposición
    if (filtros.value.disposicion && item.propuesta_disposicion !== filtros.value.disposicion) return false

    // Filtro por valor mínimo
    if (filtros.value.valorMinimo && item.valor_total < filtros.value.valorMinimo) return false

    // Filtro por búsqueda
    if (filtros.value.busqueda) {
      const busqueda = filtros.value.busqueda.toLowerCase()
      const coincide = item.descripcion.toLowerCase().includes(busqueda) ||
                      item.nro_orden.toLowerCase().includes(busqueda) ||
                      (item.marca && item.marca.toLowerCase().includes(busqueda))
      if (!coincide) return false
    }

    return true
  })
})

const tiposDistribucion = computed(() => {
  const tipos = {}
  mercancia.value.forEach(item => {
    const tipo = item.propuesta_disposicion || 'Sin definir'
    tipos[tipo] = (tipos[tipo] || 0) + 1
  })

  return Object.entries(tipos).map(([nombre, cantidad]) => ({ nombre, cantidad }))
})

const todosSeleccionados = computed(() => {
  return mercanciaFiltrada.value.length > 0 && 
         mercanciaFiltrada.value.every(item => mercanciaSeleccionada.value.includes(item.id))
})

const fechaMinima = computed(() => {
  return new Date().toISOString().split('T')[0]
})

// Métodos
const toggleTodos = () => {
  if (todosSeleccionados.value) {
    mercanciaSeleccionada.value = []
  } else {
    mercanciaSeleccionada.value = mercanciaFiltrada.value.map(item => item.id)
  }
}

const seleccionarTodos = () => {
  mercanciaSeleccionada.value = mercanciaFiltrada.value.map(item => item.id)
}

const procesarSeleccionados = () => {
  if (mercanciaSeleccionada.value.length === 0) return
  
  const mensaje = `¿Procesar ${mercanciaSeleccionada.value.length} item(s) seleccionado(s)?`
  if (confirm(mensaje)) {
    // Aquí iría la lógica para procesar los items seleccionados
    console.log('Procesando items:', mercanciaSeleccionada.value)
    mercanciaSeleccionada.value = []
  }
}

const actualizarPropuesta = (item) => {
  // Aquí iría la lógica para actualizar la propuesta en la API
  console.log('Actualizando propuesta:', item.id, item.propuesta_disposicion)
}

const verDetalleMercancia = (item) => {
  // Navegar al detalle del caso con el inventario abierto
  // router.push(`/casos/${item.nro_orden}?tab=mercancia`)
  console.log('Ver detalle:', item)
}

const programarDisposicion = (item) => {
  modalDisposicion.value.visible = true
  modalDisposicion.value.item = item
  modalDisposicion.value.tipo = item.propuesta_disposicion || 'donacion'
  modalDisposicion.value.fecha = ''
  modalDisposicion.value.observaciones = ''
}

const cerrarModalDisposicion = () => {
  modalDisposicion.value.visible = false
  modalDisposicion.value.item = null
}

const confirmarDisposicion = () => {
  if (!modalDisposicion.value.fecha) {
    alert('Debe seleccionar una fecha')
    return
  }

  // Aquí iría la lógica para programar la disposición
  console.log('Programando disposición:', modalDisposicion.value)
  
  cerrarModalDisposicion()
  alert('Disposición programada correctamente')
}

const exportarReporte = () => {
  // Aquí iría la lógica para exportar el reporte
  console.log('Exportando reporte...')
}

const actualizarDatos = () => {
  // Aquí iría la lógica para actualizar los datos
  console.log('Actualizando datos...')
}

const getDiasVencerClass = (dias) => {
  if (dias < 0) return 'text-danger fw-bold'
  if (dias <= 7) return 'text-danger'
  if (dias <= 30) return 'text-warning'
  return 'text-success'
}

const getEstadoClass = (estado) => {
  const clases = {
    'bueno': 'badge bg-success',
    'regular': 'badge bg-warning text-dark',
    'malo': 'badge bg-danger',
    'vencido': 'badge bg-dark'
  }
  return clases[estado] || 'badge bg-secondary'
}

const formatearNumero = (numero) => {
  return new Intl.NumberFormat('es-ES').format(numero)
}

const formatearMoneda = (valor) => {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'CLP'
  }).format(valor)
}

const formatearFecha = (fecha) => {
  return new Date(fecha).toLocaleDateString('es-ES')
}

// Lifecycle
onMounted(() => {
  mercancia.value = mercanciaEjemplo
})
</script>

<style scoped>
.panel-vencimientos {
  padding: 1rem;
}

.card {
  box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
  border: 1px solid rgba(0, 0, 0, 0.125);
}

.table th {
  font-weight: 600;
  font-size: 0.875rem;
}

.table td {
  vertical-align: middle;
  font-size: 0.875rem;
}

.btn-group-sm .btn {
  padding: 0.25rem 0.375rem;
}

.badge {
  font-size: 0.75em;
}

.modal.show {
  animation: fadeIn 0.15s ease-in;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.form-check-input:checked {
  background-color: #0d6efd;
  border-color: #0d6efd;
}
</style>