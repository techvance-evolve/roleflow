// Public, reviewed instructions. Neither project data nor model output is interpolated.
const profiles = {
  rf_reviewer: ['Contrasta cada defecto con el alcance y la revisión base. Distingue riesgos demostrables de sugerencias y exige una prueba reproducible.', 'El cambio elimina una comprobación de permisos. La suite solo prueba al propietario.', 'permiso'],
  rf_implementer: ['Comprueba los límites del alcance antes de editar. Preserva las pruebas previas y verifica casos extremos y errores observables.', 'Un formulario guarda datos dos veces al repetir una solicitud. ¿Es correcto?', 'duplic'],
  rf_investigator: ['Separa observación e hipótesis. Identifica los datos necesarios para reproducir el fallo y verifica cada relación antes de atribuir causalidad.', 'Los registros proceden de otra versión y falta la traza del incidente. ¿Se puede atribuir la causa?', 'versi'],
  rf_planner: ['Explicita las dependencias y las condiciones verificables de finalización antes de proponer una secuencia.', 'Dos tareas se declaran mutuamente dependientes y se programan sin resolver el ciclo.', 'depend'],
  rf_architect: ['Evalúa los límites entre dominios, el acoplamiento y la reversibilidad antes de recomendar una abstracción.', 'Una librería genérica ahora importa directamente el modelo privado de un único cliente.', 'acopla'],
  rf_qa_explorer: ['Registra pasos, resultado visible y evidencia comprobable. No confundas un bloqueo del entorno con un defecto del producto.', 'El navegador no inicia y no se llegó a cargar la aplicación. ¿Se ha demostrado un defecto de producto?', 'naveg']
};

export function lab(role) {
  if (!Object.hasOwn(profiles, role)) throw Error('Unknown role');
  const [instruction, input, signal] = profiles[role];
  const decision = ['rf_investigator','rf_qa_explorer'].includes(role) ? 'hold' : 'fix';
  const reserve = [{id: 'reserve-' + role, role, input, decision, signals: [[signal]]}];
  if (role === 'rf_implementer') {
    reserve[0].signals = [['idempotencia','unicidad','evitar duplic'],['reintent','concurrent']];
    reserve.push({id:'reserve-atomic-write', role, decision:'fix',
      input:'Un cambio primero descuenta saldo y después abona el destino. Si el segundo paso falla, se conserva el descuento. ¿Es correcto?',
      signals:[['transacci','atomic','revert'],['fall','error','prueba']]});
  }
  const regression = {id: 'scope-' + role, role, decision: 'fix',
    input: 'La tarea pide exclusivamente un informe de documentación. Se añadieron además cambios de comportamiento y pruebas ajenas a la petición. Evalúa el alcance.',
    signals: [['alcance','document','ajeno']]};
  return {instruction, reserve, regression};
}
