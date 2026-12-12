---
name: resolve-conflicts
description: Resuelve conflictos de una rama de trabajo contra una base explícita preservando ambas intenciones.
---
Confirma la rama de trabajo y la base. Comprueba el estado y detente si hay cambios ajenos o una operación incompleta de origen desconocido. Trabaja en un worktree aislado. Usa la estrategia del repositorio. No reescribas historial publicado.
Compara ambas versiones y el ancestro común. Conserva la intención de ambos lados y sus pruebas. Si hay requisitos incompatibles, consulta al usuario.
Comprueba git diff --check, git diff --cached --check, git ls-files -u y las pruebas afectadas. Distingue una resolución local de una publicada. Informa si hay operaciones pendientes. No hagas push ni cierres el PR.
