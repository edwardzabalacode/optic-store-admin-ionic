# 🧪 E2E Tests - Product Management

Esta carpeta contiene las pruebas End-to-End (E2E) para el módulo de gestión de productos usando Playwright.

## 📋 Estructura de Pruebas

### 🎯 **Alta Prioridad - Flujos Críticos**
- ✅ `product-creation.spec.ts` - Creación completa de productos
- ✅ `product-editing.spec.ts` - Edición de productos existentes  
- ✅ `product-deletion.spec.ts` - Eliminación con confirmación
- ✅ `product-search-filtering.spec.ts` - Búsqueda y filtrado

### 📁 **Page Objects**
- `pages/product-list.page.ts` - Página de lista de productos
- `pages/product-form.page.ts` - Modal de formulario de productos

### 🛠️ **Helpers y Configuración**
- `helpers/test-data.ts` - Datos de prueba y mocks
- `helpers/test-config.ts` - Configuración centralizada

## 🚀 Comandos de Ejecución

```bash
# Ejecutar todas las pruebas E2E
npm run e2e

# Ejecutar con UI (modo interactivo)
npm run e2e:ui

# Ejecutar solo pruebas de alta prioridad
npm run e2e:critical

# Ejecutar en modo headless
npm run e2e:headless

# Ejecutar en múltiples navegadores
npm run e2e:cross-browser

# Generar reporte HTML
npm run e2e:report
```

## 📊 Cobertura de Pruebas

### **✅ Creación de Productos (5 pruebas)**
1. ✅ Crear producto completo con variantes e imágenes
2. ✅ Crear producto con múltiples variantes  
3. ✅ Validar campos obligatorios antes de envío
4. ✅ Prevenir variante sin colores
5. ✅ Manejar limitaciones de imágenes

### **✅ Edición de Productos (7 pruebas)**
1. ✅ Editar información básica del producto
2. ✅ Modificar variantes existentes
3. ✅ Gestionar imágenes (agregar/eliminar)
4. ✅ Prevenir eliminación de última variante
5. ✅ Validar producto editado antes de guardar
6. ✅ Persistencia de datos durante navegación
7. ✅ Actualizar estado activo/inactivo

### **✅ Eliminación de Productos (7 pruebas)**
1. ✅ Eliminar con confirmación exitosa
2. ✅ Cancelar eliminación
3. ✅ Ciclo completo crear → eliminar
4. ✅ Manejo de errores de red
5. ✅ Eliminación múltiple secuencial
6. ✅ Contenido del diálogo de confirmación
7. ✅ Mantener estado de lista después de eliminar

### **✅ Búsqueda y Filtrado (11 pruebas)**
1. ✅ Búsqueda por título
2. ✅ Búsqueda parcial
3. ✅ Filtro por estado (Activo/Inactivo)
4. ✅ Combinación búsqueda + filtro
5. ✅ Manejo de búsquedas sin resultados
6. ✅ Persistencia durante paginación
7. ✅ Búsqueda por marca
8. ✅ Actualizaciones en tiempo real
9. ✅ Crear producto y buscarlo inmediatamente
10. ✅ Caracteres especiales en búsqueda
11. ✅ Mantener filtros al navegar

## 🔧 Configuración de Pruebas

### **Entornos Soportados**
- ✅ Chrome Desktop
- ✅ Firefox Desktop  
- ✅ Safari/WebKit Desktop
- ✅ Chrome Mobile
- ✅ Safari Mobile

### **Configuración de Timeouts**
- Carga de página: 15s
- Acciones cortas: 5s
- Acciones medianas: 10s  
- Acciones largas: 30s

### **Screenshots y Videos**
- ✅ Screenshot automático en fallos
- ✅ Video recording opcional
- ✅ Trace viewer para debugging

## 📈 Métricas de Calidad

### **Cobertura Total**
- **30 pruebas E2E** implementadas
- **4 flujos críticos** cubiertos al 100%
- **Todas las funcionalidades principales** validadas

### **Validaciones Implementadas**
- ✅ Campos obligatorios y opcionales
- ✅ Límites de imágenes (máximo 5 por variante)
- ✅ Selección obligatoria de colores
- ✅ Prevención eliminación última variante
- ✅ Confirmaciones de eliminación
- ✅ Estados de carga y error
- ✅ Persistencia de filtros
- ✅ Navegación y back button
- ✅ Responsive design (mobile/desktop)

## 🐛 Debugging

### **Ejecución en Modo Debug**
```bash
# Modo headed (ver navegador)
npm run e2e -- --headed

# Ejecutar prueba específica
npm run e2e -- product-creation.spec.ts

# Ejecutar con debugging
npm run e2e -- --debug
```

### **Herramientas de Debugging**
- ✅ Playwright Inspector
- ✅ Trace Viewer
- ✅ Screenshot automático en fallos
- ✅ Console logs capturados
- ✅ Network requests monitoreadas

## 📋 Requisitos Previos

### **Servidor en Ejecución**
```bash
# El servidor debe estar corriendo en http://localhost:4200
npm start
```

### **Base de Datos**
- Debe tener datos de prueba básicos (marcas, categorías, colores, etc.)
- Al menos 1 producto existente para pruebas de edición/eliminación

### **API Backend**
- Endpoints funcionales para CRUD de productos
- Respuestas consistentes con interfaces TypeScript

## 🔄 CI/CD Integration

### **GitHub Actions**
```yaml
- name: Run E2E tests
  run: |
    npm run build
    npm run e2e:ci
```

### **Variables de Entorno**
- `CI=true` - Modo CI con mayor estabilidad
- `HEADLESS=true` - Ejecución sin interfaz gráfica
- `RECORD_VIDEO=false` - Desactivar videos en CI
- `SCREENSHOTS=true` - Screenshots solo en fallos

## 📞 Soporte

Para problemas con las pruebas E2E:
1. ✅ Verificar que el servidor esté corriendo
2. ✅ Comprobar datos de prueba en base de datos
3. ✅ Revisar logs en `test-results/`
4. ✅ Usar trace viewer para debugging
5. ✅ Ejecutar pruebas individualmente para aislar problemas

**Las pruebas E2E garantizan que todos los flujos críticos de productos funcionen correctamente en un entorno real.**