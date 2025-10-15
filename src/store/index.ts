import { defineStore } from 'pinia'

// Store para gestionar el estado de la aplicación de aduana
export const useAduanaStore = defineStore('aduana', {
  state: () => ({
    // Estado de usuario
    user: null as any,
    isAuthenticated: false,
    
    // Estado de la aplicación
    loading: false,
    
    // Datos específicos de aduana
    documents: [] as any[],
    shipments: [] as any[]
  }),
  
  getters: {
    getDocumentCount: (state) => state.documents.length,
    getShipmentCount: (state) => state.shipments.length,
    isLoading: (state) => state.loading
  },
  
  actions: {
    // Acciones de autenticación
    setUser(user: any) {
      this.user = user
      this.isAuthenticated = true
    },
    
    logout() {
      this.user = null
      this.isAuthenticated = false
    },
    
    // Acciones de carga
    setLoading(status: boolean) {
      this.loading = status
    },
    
    // Acciones para documentos
    addDocument(document: any) {
      this.documents.push(document)
    },
    
    removeDocument(documentId: string) {
      this.documents = this.documents.filter(doc => doc.id !== documentId)
    },
    
    // Acciones para envíos
    addShipment(shipment: any) {
      this.shipments.push(shipment)
    },
    
    removeShipment(shipmentId: string) {
      this.shipments = this.shipments.filter(ship => ship.id !== shipmentId)
    }
  }
})