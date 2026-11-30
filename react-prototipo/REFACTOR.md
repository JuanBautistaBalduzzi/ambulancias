# Refactor del App activo

## Estructura y archivos

- [src/App.tsx](src/App.tsx): composición, rutas explícitas y contrato de Personal.
- [src/components/layout/AppLayout.tsx](src/components/layout/AppLayout.tsx): cabecera, pestañas controladas, sidebar con `NavLink` y tema.
- Pantallas reales, con datos y acciones recibidos mediante modelos tipados:
  - [src/screens/CargaScreen.tsx](src/screens/CargaScreen.tsx)
  - [src/screens/OperadorScreen.tsx](src/screens/OperadorScreen.tsx)
  - [src/screens/MetricasScreen.tsx](src/screens/MetricasScreen.tsx)
  - [src/screens/FacturacionScreen.tsx](src/screens/FacturacionScreen.tsx)
- Hooks de estado y lógica:
  - [src/hooks/useAppModel.ts](src/hooks/useAppModel.ts): composición por encima de las rutas, pestañas y ciclo de vida de modales.
  - [src/hooks/useCarga.ts](src/hooks/useCarga.ts): wizard, últimos casos, previsualización/aplicación de guardia y alta de unidad.
  - [src/hooks/useDispatch.ts](src/hooks/useDispatch.ts): flota compartida, filtros, ordenamiento, asignación, estados y colas.
  - [src/hooks/useMetrics.ts](src/hooks/useMetrics.ts): filtros, cálculos y configuración de gráficos.
  - [src/hooks/useBilling.ts](src/hooks/useBilling.ts): generación, históricos y catálogo.
  - El hook de tema carga la preferencia al inicializar y funciona incluso sin localStorage disponible.
- Dominio y datos:
  - [src/domain/types.ts](src/domain/types.ts)
  - [src/domain/presentation.ts](src/domain/presentation.ts)
  - [src/domain/guardExcel.ts](src/domain/guardExcel.ts)
  - [src/data/carga.ts](src/data/carga.ts)
  - [src/data/dispatch.ts](src/data/dispatch.ts)
  - [src/data/metrics.ts](src/data/metrics.ts)
  - [src/data/billing.ts](src/data/billing.ts)
- Componentes presentacionales con props tipadas:
  - Carga: [GuardTable](src/components/carga/GuardTable.tsx), [RecentCasesTable](src/components/carga/RecentCasesTable.tsx), [LoadWizard](src/components/carga/LoadWizard.tsx), [PersonnelPanel](src/components/carga/PersonnelPanel.tsx), [AmbulancePanel](src/components/carga/AmbulancePanel.tsx).
  - Operador: [IncidentFilters](src/components/operator/IncidentFilters.tsx), [IncidentTable](src/components/operator/IncidentTable.tsx), [AmbulanceSidebar](src/components/operator/AmbulanceSidebar.tsx), [ResourceQueues](src/components/operator/ResourceQueues.tsx), [IncidentModal](src/components/operator/IncidentModal.tsx).
  - Métricas: [MetricCard](src/components/metrics/MetricCard.tsx), [TriagePerformance](src/components/metrics/TriagePerformance.tsx), [TriageDistribution](src/components/metrics/TriageDistribution.tsx), [CasesTimeline](src/components/metrics/CasesTimeline.tsx).
  - Facturación: [PeriodFields](src/components/billing/PeriodFields.tsx), [InvoiceTable](src/components/billing/InvoiceTable.tsx), [HistoryTable](src/components/billing/HistoryTable.tsx), [GenerationModal](src/components/billing/GenerationModal.tsx), [CatalogPanel](src/components/billing/CatalogPanel.tsx).
  - Compartidos: [Modal](src/components/Modal.tsx) con foco, Escape y restauración del scroll; [ModalBackdrop](src/components/shared/ModalBackdrop.tsx) lo compone para las pantallas anteriores. [MapPreview](src/components/shared/MapPreview.tsx) mantiene el mapa ilustrativo.

## Navegación y personal

La aplicación utiliza `react-router-dom` y un único `BrowserRouter` en [src/main.tsx](src/main.tsx).
No se agregó un router anidado ni navegación manual mediante History API.

`App` importa `usePersonnel` y `PersonalScreen` con exports nombrados. Espera:

- `usePersonnel()` → `{ personnel, createPersonnel }`.
- `PersonalScreen` → props `{ personnel: Personnel[]; onCreate: (draft: PersonnelDraft) => string | null }`.

Los módulos están implementados en [src/hooks/usePersonnel.ts](src/hooks/usePersonnel.ts) y [src/screens/PersonalScreen.tsx](src/screens/PersonalScreen.tsx). El formulario, la foto, la tabla, la guía de dotación y los campos reutilizables están separados en componentes con props.

- Roles: médico, enfermero, técnico en emergencias, conductor y camillero.
- Política del prototipo: matrícula obligatoria para médico/enfermero; opcional para técnico; no aplica a conductor/camillero. No sustituye una validación de habilitación profesional.
- Foto: JPG, PNG o WebP, hasta 5 MB, mínimo 480 × 480 px; normalizada a JPEG de hasta 1024 px por lado. No se detectan caras ni se garantiza aptitud biométrica.
- Nombre, apellido, email, DNI, rol, matrícula según corresponda y autorización de foto. DNI y correo únicos en la sesión.
- El rol y concepto de facturación quedan guardados en la ficha para una integración posterior; no se calculan honorarios ni se generan liquidaciones por persona todavía.
- Recursos consume el mismo registro de personal, sin un alta alternativa incompleta.
- Datos y fotos exclusivamente en memoria: sobreviven a la navegación interna, pero no a una recarga. No se envían a ningún servidor ni se guardan en localStorage.
- Para producción hacen falta backend, controles de acceso, almacenamiento seguro, política de conservación y medidas específicas antes de habilitar usos biométricos.

Las rutas son `/carga`, `/operador`, `/metricas`, `/facturacion` y `/personal`; cualquier otra ruta redirige a `/carga` con `replace`.

## Comportamiento conservado

- Estado en memoria sobre `Routes`: navegar no reinicia casos, guardia, unidades, colas, catálogo ni facturas.
- Cambio de ruta: cierra los tres tipos de modal y recupera el scroll del documento.
- Wizard de cuatro pasos, selección/autocompletado, cobertura, triage/síntomas, traslado con retorno y últimos diez casos.
- Lectura de Excel, alias de columnas, horas numéricas Excel, vista previa, descarte, aplicación y plantilla descargable.
- Guardia aplicada actualiza flota y colas compartidas con operador y métricas.
- Filtros/búsqueda/ordenamiento, expansión y doble clic de incidentes, menús de estados, panel de ambulancias, asignación por drag/drop, reasignación y reordenamiento de colas.
- Baja operativa con motivo y vuelta a guardia.
- Métricas operativas y por unidad, zona, períodos y gráficos sensibles al tema.
- Generación y confirmación de factura, históricos, catálogo y modal de previsualización.

El formulario legacy incompleto de alta de ambulanciero fue eliminado y reemplazado por un enlace a `/personal`. La lista y el selector de responsable de Recursos usan el registro compartido de personal.

Se mantienen las limitaciones preexistentes del prototipo: datos en memoria, mapas ilustrativos, métricas simuladas, totales demo y controles de históricos sin filtrado conectado. El refactor no agrega backend, persistencia ni reconocimiento/inferencia de identidad por fotografía.

## Verificación

- Compilación con TypeScript y Vite.
- Pruebas de dominio con `npm test`: matrícula por rol, conceptos, campos, duplicados, foto y autorización.
- Comprobación en navegador de las cinco rutas y de un alta de conductor sin matrícula con imagen sintética de prueba.
- Comprobación de permanencia de personal entre rutas y su aparición en Recursos.
- Rechazo de foto faltante y de imagen de baja resolución; matrícula obligatoria para médicos y no solicitada para camilleros.
- Las pruebas de fotos usan imágenes sintéticas, no fotografías de personas reales.
- Acceso directo a las cinco rutas, fallback a Carga y vista de Personal a 390 px sin desbordamiento horizontal.
- Altas de ambulancia y catálogo; foco, Escape y scroll al abrir/cerrar modales de Carga, Facturación y Personal.

Advertencias del entorno: npm recomienda una versión más reciente de Node que la instalada (18.16.1), informa vulnerabilidades en el árbol de dependencias y Vite advierte un bundle grande. El build termina correctamente; no se ejecutó una actualización forzada de dependencias ajenas al alcance.

Checklist de regresión ampliado (manual):

1. Abrir cada ruta directamente, navegar con sidebar, atrás/adelante y comprobar fallback.
2. Completar y cancelar el wizard en sus dos modalidades; comprobar autocompletado y lista reciente.
3. Descargar plantilla; importar archivo válido, vacío e inválido; descartar/aplicar y comprobar flota.
4. Agregar una unidad; navegar y verificar que sigue disponible.
5. Buscar, filtrar, ordenar, expandir y abrir detalle de incidentes.
6. Arrastrar una ambulancia al incidente; reasignar, marcar en camino, finalizar/cancelar y verificar colas.
7. Reordenar colas, poner una unidad fuera de servicio y devolverla a guardia.
8. Cambiar tema, período, zona y unidad en métricas.
9. Generar/cancelar/confirmar facturación, verificar históricos y agregar un costo al catálogo.
10. Abrir Personal desde el sidebar y desde recursos; comprobar el contrato `onCreate`.
11. Abrir un modal y navegar atrás/adelante: comprobar cierre y restauración del scroll.