<template>
  <div class="inventario-mercancia">
    <!-- Header del inventario -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h5 class="mb-0">Inventario de Mercancías Incautadas</h5>
      <div class="btn-group">
        <button @click="agregarItem" class="btn btn-primary btn-sm">
          <i class="fas fa-plus"></i> Agregar Item
        </button>
        <div class="btn-group">
          <button type="button" class="btn btn-outline-secondary btn-sm dropdown-toggle" data-bs-toggle="dropdown">
            <i class="fas fa-magic"></i> Plantillas
          </button>
          <ul class="dropdown-menu">
            <li><a class="dropdown-item" @click="agregarPlantilla('cigarrillos')" href="#"><i class="fas fa-smoking"></i> Cigarrillos</a></li>
            <li><a class="dropdown-item" @click="agregarPlantilla('licores')" href="#"><i class="fas fa-wine-bottle"></i> Licores</a></li>
            <li><a class="dropdown-item" @click="agregarPlantilla('medicamentos')" href="#"><i class="fas fa-pills"></i> Medicamentos</a></li>
            <li><a class="dropdown-item" @click="agregarPlantilla('electronica')" href="#"><i class="fas fa-mobile-alt"></i> Electrónicos</a></li>
            <li><a class="dropdown-item" @click="agregarPlantilla('textiles')" href="#"><i class="fas fa-tshirt"></i> Textiles</a></li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Tabla de mercancías -->
    <div class="card">
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-dark">
              <tr>
                <th style="width: 50px;">#</th>
                <th>Descripción</th>
                <th style="width: 100px;">Cantidad</th>
                <th style="width: 80px;">Unidad</th>
                <th style="width: 120px;">Valor Unit.</th>
                <th style="width: 120px;">Valor Total</th>
                <th style="width: 100px;">Estado</th>
                <th style="width: 100px;">Vencimiento</th>
                <th style="width: 80px;">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="items.length === 0">
                <td colspan="9" class="text-center text-muted py-4">
                  <i class="fas fa-boxes fa-2x mb-2"></i>
                  <br>
                  No hay mercancías registradas
                </td>
              </tr>
              <tr v-for="(item, index) in items" :key="item.id">
                <td>{{ index + 1 }}</td>
                <td>
                  <div v-if="item.editando">
                    <input 
                      v-model="item.descripcion" 
                      type="text" 
                      class="form-control form-control-sm"
                      placeholder="Descripción del producto"
                      required
                    >
                    <input 
                      v-model="item.marca" 
                      type="text" 
                      class="form-control form-control-sm mt-1"
                      placeholder="Marca (opcional)"
                    >
                  </div>
                  <div v-else>
                    {{ item.descripcion }}
                    <div v-if="item.marca" class="text-muted small">
                      Marca: {{ item.marca }}
                    </div>
                  </div>
                </td>
                <td>
                  <input 
                    v-if="item.editando"
                    v-model.number="item.cantidad" 
                    type="number" 
                    class="form-control form-control-sm"
                    min="0"
                    step="0.01"
                  >
                  <span v-else>{{ formatearNumero(item.cantidad) }}</span>
                </td>
                <td>
                  <select 
                    v-if="item.editando"
                    v-model="item.unidad" 
                    class="form-select form-select-sm"
                  >
                    <option value="unidades">Unidades</option>
                    <option value="kg">Kg</option>
                    <option value="litros">Litros</option>
                    <option value="cajas">Cajas</option>
                    <option value="metros">Metros</option>
                  </select>
                  <span v-else>{{ item.unidad }}</span>
                </td>
                <td>
                  <input 
                    v-if="item.editando"
                    v-model.number="item.valor_unitario" 
                    type="number" 
                    class="form-control form-control-sm"
                    min="0"
                    step="0.01"
                  >
                  <span v-else>{{ formatearMoneda(item.valor_unitario) }}</span>
                </td>
                <td>
                  <strong>{{ formatearMoneda(item.cantidad * item.valor_unitario) }}</strong>
                </td>
                <td>
                  <select 
                    v-if="item.editando"
                    v-model="item.estado" 
                    class="form-select form-select-sm"
                  >
                    <option value="bueno">Bueno</option>
                    <option value="regular">Regular</option>
                    <option value="malo">Malo</option>
                    <option value="vencido">Vencido</option>
                  </select>
                  <span v-else :class="getEstadoClass(item.estado)">
                    {{ item.estado }}
                  </span>
                </td>
                <td>
                  <input 
                    v-if="item.editando"
                    v-model="item.fecha_vencimiento" 
                    type="date" 
                    class="form-control form-control-sm"
                  >
                  <div v-else>
                    <span v-if="item.fecha_vencimiento">
                      {{ formatearFecha(item.fecha_vencimiento) }}
                    </span>
                    <span v-else class="text-muted">N/A</span>
                    <div v-if="estaProximoAVencer(item.fecha_vencimiento)" class="text-warning small">
                      <i class="fas fa-exclamation-triangle"></i> Próximo a vencer
                    </div>
                  </div>
                </td>
                <td>
                  <div class="btn-group btn-group-sm">
                    <button 
                      v-if="item.editando"
                      @click="guardarItem(item)" 
                      class="btn btn-success"
                      title="Guardar"
                    >
                      <i class="fas fa-check"></i>
                    </button>
                    <button 
                      v-if="item.editando"
                      @click="cancelarEdicion(item)" 
                      class="btn btn-secondary"
                      title="Cancelar"
                    >
                      <i class="fas fa-times"></i>
                    </button>
                    <button 
                      v-if="!item.editando"
                      @click="editarItem(item)" 
                      class="btn btn-outline-warning"
                      title="Editar"
                    >
                      <i class="fas fa-edit"></i>
                    </button>
                    <button 
                      @click="eliminarItem(item.id)" 
                      class="btn btn-outline-danger"
                      title="Eliminar"
                    >
                      <i class="fas fa-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Resumen del inventario -->
    <div class="row mt-3">
      <div class="col-md-6">
        <div class="card bg-light">
          <div class="card-body">
            <h6 class="card-title">Resumen del Inventario</h6>
            <div class="row">
              <div class="col-6">
                <div class="text-center">
                  <div class="h4 text-primary">{{ items.length }}</div>
                  <small class="text-muted">Items Totales</small>
                </div>
              </div>
              <div class="col-6">
                <div class="text-center">
                  <div class="h4 text-success">{{ formatearMoneda(valorTotal) }}</div>
                  <small class="text-muted">Valor Total</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card bg-light">
          <div class="card-body">
            <h6 class="card-title">Estado de Mercancías</h6>
            <div class="row text-center">
              <div class="col-3">
                <div class="text-success">{{ contarPorEstado('bueno') }}</div>
                <small>Bueno</small>
              </div>
              <div class="col-3">
                <div class="text-warning">{{ contarPorEstado('regular') }}</div>
                <small>Regular</small>
              </div>
              <div class="col-3">
                <div class="text-danger">{{ contarPorEstado('malo') }}</div>
                <small>Malo</small>
              </div>
              <div class="col-3">
                <div class="text-dark">{{ contarPorEstado('vencido') }}</div>
                <small>Vencido</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal para opciones de disposición -->
    <div v-if="itemsProximosVencer.length > 0" class="alert alert-warning mt-3">
      <h6><i class="fas fa-exclamation-triangle"></i> Atención: Mercancías próximas a vencer</h6>
      <p class="mb-2">{{ itemsProximosVencer.length }} item(s) están próximos a vencer:</p>
      <ul class="mb-2">
        <li v-for="item in itemsProximosVencer" :key="item.id">
          {{ item.descripcion }} - Vence: {{ formatearFecha(item.fecha_vencimiento) }}
        </li>
      </ul>
      <button @click="procesarDisposicion" class="btn btn-warning btn-sm">
        <i class="fas fa-cog"></i> Gestionar Disposición
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'

// Types
interface MercanciaItem {
  id: number
  descripcion: string
  marca: string
  cantidad: number
  unidad: string
  valor_unitario: number
  estado: string
  fecha_vencimiento: string | null
  editando: boolean
  original: MercanciaItem | null
}

// Props (for future API integration)
defineProps<{
  nroOrden: string
}>()

// Emits
const emit = defineEmits<{
  actualizarTotal: [total: number]
}>()

// Estado reactivo
const items = ref<MercanciaItem[]>([])
let contadorId = 1

// Datos de ejemplo
const itemsEjemplo: MercanciaItem[] = [
  {
    id: 1,
    descripcion: 'Cigarrillos marca XX',
    marca: 'Marlboro',
    cantidad: 500,
    unidad: 'cajas',
    valor_unitario: 5000,
    estado: 'bueno',
    fecha_vencimiento: '2025-06-30',
    editando: false,
    original: null
  },
  {
    id: 2,
    descripcion: 'Whisky importado',
    marca: 'Johnnie Walker',
    cantidad: 24,
    unidad: 'unidades',
    valor_unitario: 45000,
    estado: 'bueno',
    fecha_vencimiento: null,
    editando: false,
    original: null
  },
  {
    id: 3,
    descripcion: 'Medicamentos sin registro',
    marca: '',
    cantidad: 100,
    unidad: 'unidades',
    valor_unitario: 1200,
    estado: 'regular',
    fecha_vencimiento: '2024-12-15',
    editando: false,
    original: null
  }
]

// Computed properties
const valorTotal = computed(() => {
  return items.value.reduce((total, item) => {
    return total + (item.cantidad * item.valor_unitario)
  }, 0)
})

const itemsProximosVencer = computed(() => {
  const ahora = new Date()
  const treintaDias = new Date(ahora.getTime() + (30 * 24 * 60 * 60 * 1000))
  
  return items.value.filter(item => {
    if (!item.fecha_vencimiento) return false
    const fechaVencimiento = new Date(item.fecha_vencimiento)
    return fechaVencimiento <= treintaDias && fechaVencimiento > ahora
  })
})

// Métodos
const agregarItem = () => {
  const nuevoItem: MercanciaItem = {
    id: contadorId++,
    descripcion: '',
    marca: '',
    cantidad: 1,
    unidad: 'unidades',
    valor_unitario: 0,
    estado: 'bueno',
    fecha_vencimiento: null,
    editando: true,
    original: null
  }
  
  items.value.push(nuevoItem)
}

const agregarPlantilla = (tipo: string) => {
  const plantillas: Record<string, Partial<MercanciaItem>> = {
    cigarrillos: {
      descripcion: 'Cigarrillos',
      unidad: 'cajas',
      valor_unitario: 5000,
      estado: 'bueno'
    },
    licores: {
      descripcion: 'Bebidas alcohólicas',
      unidad: 'botellas',
      valor_unitario: 15000,
      estado: 'bueno'
    },
    medicamentos: {
      descripcion: 'Medicamentos',
      unidad: 'unidades',
      valor_unitario: 1000,
      estado: 'regular',
      fecha_vencimiento: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    },
    electronica: {
      descripcion: 'Dispositivos electrónicos',
      unidad: 'unidades',
      valor_unitario: 50000,
      estado: 'bueno'
    },
    textiles: {
      descripcion: 'Productos textiles',
      unidad: 'unidades',
      valor_unitario: 25000,
      estado: 'bueno'
    }
  }

  const plantilla = plantillas[tipo]
  if (plantilla) {
    const nuevoItem: MercanciaItem = {
      id: contadorId++,
      descripcion: plantilla.descripcion || '',
      marca: '',
      cantidad: 1,
      unidad: plantilla.unidad || 'unidades',
      valor_unitario: plantilla.valor_unitario || 0,
      estado: plantilla.estado || 'bueno',
      fecha_vencimiento: plantilla.fecha_vencimiento || null,
      editando: true,
      original: null
    }
    
    items.value.push(nuevoItem)
  }
}

const editarItem = (item: MercanciaItem) => {
  item.original = { ...item }
  item.editando = true
}

const guardarItem = (item: MercanciaItem) => {
  if (!item.descripcion) {
    alert('La descripción es obligatoria')
    return
  }
  
  item.editando = false
  item.original = null
  
  // Aquí iría la lógica para guardar en la API
  console.log('Guardando item:', item)
}

const cancelarEdicion = (item: MercanciaItem) => {
  if (item.original) {
    // Restaurar valores originales
    Object.assign(item, item.original)
    item.original = null
  } else {
    // Es un item nuevo, eliminarlo
    eliminarItem(item.id)
  }
  item.editando = false
}

const eliminarItem = (itemId: number) => {
  if (confirm('¿Está seguro de eliminar este item?')) {
    items.value = items.value.filter(item => item.id !== itemId)
  }
}

const contarPorEstado = (estado: string) => {
  return items.value.filter(item => item.estado === estado).length
}

const estaProximoAVencer = (fechaVencimiento: string | null) => {
  if (!fechaVencimiento) return false
  
  const ahora = new Date()
  const treintaDias = new Date(ahora.getTime() + (30 * 24 * 60 * 60 * 1000))
  const fechaVenc = new Date(fechaVencimiento)
  
  return fechaVenc <= treintaDias && fechaVenc > ahora
}

const getEstadoClass = (estado: string) => {
  const clases: Record<string, string> = {
    'bueno': 'badge bg-success',
    'regular': 'badge bg-warning text-dark',
    'malo': 'badge bg-danger',
    'vencido': 'badge bg-dark'
  }
  return clases[estado] || 'badge bg-secondary'
}

const formatearNumero = (numero: number) => {
  return new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(numero)
}

const formatearMoneda = (valor: number) => {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'CLP'
  }).format(valor)
}

const formatearFecha = (fecha: string | null) => {
  if (!fecha) return ''
  return new Date(fecha).toLocaleDateString('es-ES')
}

const procesarDisposicion = () => {
  // Aquí iría la lógica para abrir el panel de disposición
  alert('Abriendo panel de gestión de disposición...')
}

// Watchers
watch(() => items.value.length, (nuevoTotal) => {
  emit('actualizarTotal', nuevoTotal)
}, { immediate: true })

// Lifecycle
onMounted(() => {
  // Cargar items desde la API basado en nroOrden
  items.value = itemsEjemplo
  contadorId = Math.max(...itemsEjemplo.map(item => item.id)) + 1
})
</script>

<style scoped>
.inventario-mercancia {
  background-color: #f8f9fa;
  padding: 1rem;
  border-radius: 0.375rem;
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

.form-control-sm, .form-select-sm {
  font-size: 0.875rem;
}

.badge {
  font-size: 0.75em;
}

.alert {
  border-radius: 0.375rem;
}

.card {
  box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
}
</style>