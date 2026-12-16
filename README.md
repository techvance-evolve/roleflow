# Roleflow 3 · Codex

Instala siete agentes y cinco skills de Codex en un proyecto. Requiere Node.js 20 o superior, Codex con soporte para agentes personalizados y acceso a los modelos elegidos. No incluye un servicio en segundo plano.

## Instalación

En la raíz de un repositorio de confianza, ejecuta:

```sh
npx --yes roleflow@3.1.0 install --dry-run
npx --yes roleflow@3.1.0 install
npx --yes roleflow@3.1.0 check
```

Abre una sesión nueva de Codex en el proyecto y prueba este pedido:

> $roleflow Implementa el cambio descrito en el issue adjunto. Usa los agentes de Roleflow, ejecuta las pruebas afectadas y pide una revisión independiente. No publiques el resultado.

Para compartir la instalación, versiona los agentes en `.codex/agents/`, las skills en `.agents/skills/` y el manifiesto `.codex/roleflow.json`. Revisa los archivos antes del commit. No necesitas instalar el paquete en producción. Instalarlo con npm por sí solo no modifica el proyecto.

## Cómo se reparte el trabajo

| Agente | Modelo | Esfuerzo | Uso |
| --- | --- | --- | --- |
| rf_explorer | GPT-6 Luna | high | Encontrar archivos, símbolos y pruebas |
| rf_planner | GPT-6.2 Sol | medium | Ordenar cambios con dependencias |
| rf_implementer | GPT-6.2 Sol | medium | Implementar y ejecutar pruebas |
| rf_investigator | GPT-6.2 Sol | medium | Investigar incidentes con evidencia filtrada |
| rf_qa_explorer | GPT-6.2 Sol | medium | Explorar una interfaz temporal con datos ficticios y capturas |
| rf_reviewer | GPT-6.2 Sol | high | Revisar el resultado en una sesión independiente |
| rf_architect | GPT-6.3 Astra | high | Evaluar una decisión de diseño con autorización |

La skill `$roleflow` solicita implementación y revisión para cambios acotados. Añade exploración cuando se desconoce el área y planificación para cambios complejos. Permite una ronda de correcciones. También puedes pedir `$create-task`, `$pr-review` o `$resolve-conflicts` por separado.

Estas reglas son instrucciones para Codex. El entorno de la sesión principal controla permisos, aislamiento y acceso a modelos. Una sesión de solo lectura permite explorar y revisar. Para implementar se necesita permiso de escritura. La cuota se consume al ejecutar Codex. El paquete no usa claves ni se conecta al tablero, publica PR o programa ejecuciones.

## Actualización y retirada

Ejecuta `install` con la nueva versión para actualizar. `check` devuelve código 1 si el contenido difiere. Usa `npx --yes roleflow@3.1.0 remove --dry-run` y luego `remove` sin la opción para retirar esta versión. Los directorios y archivos ajenos se conservan.

El manifiesto contiene huellas SHA-256. Si hay archivos preexistentes o editados, la operación se detiene. Respalda tus cambios fuera de las rutas gestionadas y revisa el diff antes de restaurar o mover los archivos en conflicto. No borres el manifiesto antes de desinstalar. Para una variante personalizada, copia el agente a otro nombre de archivo y cambia también su campo name.

## Migración desde 1.x

La versión 2 sustituye el plugin OpenCode por una CLI de instalación explícita. Retira la referencia a roleflow de la lista de plugins de OpenCode en cada consumidor antes de migrar. Los proyectos que sigan en OpenCode deben fijar 1.0.7. La versión 2 no importa archivos .env, no registra hooks ni elimina configuraciones de la versión anterior. Las recomendaciones de limitar contexto sustituyen el truncado automático de 1.x.

## Desarrollo

Ejecuta `npm ci`, `npm test` y `npm pack --dry-run`. Prueba también la instalación del archivo .tgz en un repositorio temporal. El paquete se distribuye como JavaScript ESM sin compilación ni dependencias externas.

Licencia MIT.

## Evaluaciones 3.0

El evaluador funciona sin red. La suite vive en el proyecto. Cada caso tiene id único, role, input, decision esperada, signals (grupos de alternativas textuales) y opcionalmente forbid. El ejecutor entrega exclusivamente la salida de cases al agente en una sesión limpia. Las respuestas son una lista de objetos con id, decision y reason. Cada grupo requiere una coincidencia, sin distinguir acentos ni mayúsculas. Una omisión falla. La evaluación de texto es una señal aproximada que requiere revisión humana.

```sh
roleflow eval cases suite.json
roleflow eval score suite.json answers.json > baseline.json
roleflow eval compare baseline.json candidate.json
```

Solo se propone una mejora si recupera algún caso sin perder ninguno en la misma suite. Las decisiones de despliegue, ejecución de modelos y presupuesto pertenecen al consumidor. Las instalaciones 2.x se actualizan con install y conservan la protección de archivos personalizados.

## Clasificación 3.1

`roleflow triage` devuelve las instrucciones de triage-findings y el esquema JSON estricto para el revisor. El consumidor aporta la evidencia, las referencias existentes y el contexto de producto. Usa 0 para parent y duplicate sin coincidencia. La clave estable identifica la causa. El orquestador decide qué reparar, registrar o escalar y gestiona la publicación.

## Roleflow 4

`roleflow lab rf_reviewer` devuelve una instrucción genérica candidata, una prueba de alcance y un caso reservado para validación independiente. Hub selecciona el rol, ejecuta las comparaciones y gestiona la publicación. Los ejemplos reservados son públicos y se aíslan del proceso de mejora. El paquete conserva los comandos de evaluación y clasificación de la versión 3.
