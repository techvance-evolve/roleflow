---
name: roleflow
description: Ejecuta una tarea de código con agentes de Roleflow cuando se pida explícitamente el flujo Roleflow.
---
Lee las instrucciones del proyecto. Aclara objetivo, criterios, alcance y pruebas. Registra el estado inicial y preserva cambios ajenos. Si solo se solicita análisis, no implementes.

Elige el camino más corto y anuncia la elección. Usa los agentes indicados por nombre, en serie. Espera el resultado de cada uno antes de continuar. Si no existe un rol, no está disponible el modelo o faltan permisos, explica el bloqueo sin fingir que se ejecutó.

- Cambio localizado y requisitos claros: rf_implementer → rf_reviewer.
- Área desconocida o varios componentes: rf_explorer → rf_implementer → rf_reviewer.
- Cambio transversal o requisitos complejos: rf_explorer → rf_planner → rf_implementer → rf_reviewer. Para una decisión de arquitectura solicita autorización antes de añadir rf_architect tras explorar.

Pasa a cada rol solo el objetivo, los criterios y la evidencia necesaria. Un único agente puede editar. Si hay ambigüedad funcional, detente con una pregunta concreta. Para la revisión abre un agente nuevo, dale los criterios y el diff acotado, incluyendo archivos nuevos, sin la conclusión del implementador. Permite una ronda de corrección y una nueva revisión independiente. Si persisten problemas, detente.

Entrega resumen, archivos modificados, pruebas ejecutadas y omitidas, dictamen y decisiones pendientes. No hagas push, merge ni despliegues. La publicación y el estado del tablero corresponden al operador.

Si el proyecto ofrece un índice de producto, consulta solo las fichas pertinentes. Ante cambios de comportamiento actualiza la fuente canónica y regenera las vistas mediante el comando del proyecto. No copies detalles internos a campos públicos. Registra pruebas de los criterios de aceptación, escenarios no observados y cambios de documentación. Trata un límite de presupuesto como una pausa, nunca como aprobación.
