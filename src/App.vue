<script setup lang="ts">
// App component - Componente raíz de la aplicación
</script>

<template>
  <div id="app">
    <!-- Barra de navegación -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-primary">
      <div class="container">
        <router-link to="/" class="navbar-brand">
          <i class="fas fa-ship"></i> Sistema Aduanero
        </router-link>
        
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span class="navbar-toggler-icon"></span>
        </button>
        
        <div class="collapse navbar-collapse" id="navbarNav">
          <div class="navbar-nav me-auto">
            <router-link to="/" class="nav-link">
              <i class="fas fa-home"></i> Inicio
            </router-link>
            <router-link to="/casos" class="nav-link">
              <i class="fas fa-folder-open"></i> Casos
            </router-link>
            <router-link to="/vencimientos" class="nav-link">
              <i class="fas fa-clock"></i> Vencimientos
            </router-link>
            <router-link to="/auditoria" class="nav-link">
              <i class="fas fa-search"></i> Auditoría
            </router-link>
            <router-link to="/about" class="nav-link">
              <i class="fas fa-info-circle"></i> Acerca de
            </router-link>
          </div>
          
          <!-- Usuario y configuración -->
          <div class="navbar-nav">
            <div class="nav-item dropdown">
              <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
                <i class="fas fa-user"></i> Usuario
              </a>
              <ul class="dropdown-menu">
                <li><a class="dropdown-item" href="#"><i class="fas fa-cog"></i> Configuración</a></li>
                <li><hr class="dropdown-divider"></li>
                <li><a class="dropdown-item" href="#"><i class="fas fa-sign-out-alt"></i> Cerrar Sesión</a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </nav>

    <!-- Contenido principal -->
    <main class="container mt-4">
      <router-view />
    </main>

    <!-- Footer -->
    <footer class="bg-light text-center py-3 mt-5">
      <div class="container">
        <p class="mb-0">&copy; 2025 Sistema Aduanero. Todos los derechos reservados.</p>
      </div>
    </footer>
  </div>
</template>

<style>
#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

main {
  flex: 1;
}

.navbar-brand {
  font-weight: bold;
  text-decoration: none;
}

.nav-link {
  text-decoration: none;
  color: rgba(255, 255, 255, 0.75);
  margin: 0 0.5rem;
}

.nav-link:hover,
.nav-link.router-link-active {
  color: white;
}

.router-link-active {
  font-weight: bold;
}
</style>
