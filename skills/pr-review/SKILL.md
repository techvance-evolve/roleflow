---
name: pr-review
description: Revisa un PR o diff local con un revisor independiente de Roleflow.
---
Confirma la base real del PR. Para una rama compara desde el ancestro común. Para trabajo local incluye cambios preparados, sin preparar y archivos nuevos del alcance solicitado.
Envía los criterios y el diff a un nuevo rf_reviewer. No envíes la conclusión del autor. Si falta el diff o el revisor, informa el bloqueo.
Devuelve hallazgos por gravedad, ruta y línea, impacto y prueba que los reproduce. Distingue pruebas ejecutadas de propuestas. No edites ni publiques la revisión.
