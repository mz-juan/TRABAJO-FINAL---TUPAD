/**
 * Archivo de Configuración Institucional
 * Permite adaptar todo el sistema a cualquier clínica, policonsultorio o
 * centro médico sin modificar el código de los componentes React.
 */

export const clinicaConfig = {
  // Identidad institucional
  nombre: "Centro Médico",
  nombreCorto: "CM",
  slogan: "Tu salud, sin filas ni esperas.",
  subtitulo: "Reservá tu turno médico online las 24 hs de forma simple.",

  // Logotipo e isotipo (icono SVG o ruta a imagen)
  logo: {
    tipo: "icon", // 'icon' o 'image'
    iconText: "+",
    imageSrc: "/assets/logo.png"
  },

  // Canales de contacto y ubicación
  contacto: {
    direccion: "",
    ciudad: "",
    telefonoPrincipal: "",
    telefonoGuardia: "",
    email: "",
    googleMapsUrl: "",
    horarios: {
      semana: "",
      sabado: "",
      guardia: ""
    }
  },

  // Textos y botones de conversión en el Hero
  hero: {
    titulo: "Tu salud, sin filas ni esperas.",
    subtitulo: "Reservá tu turno médico online las 24 hs de forma simple, rápida y transparente.",
    btnPrimary: "Reservar Turno Ahora",
    btnSecondary: "Consultar Mis Turnos"
  },

  // Pasos de la guía rápida "¿Cómo funciona?"
  comoFunciona: [
    {
      paso: "1",
      titulo: "Elegí especialidad",
      descripcion: "Seleccioná el área médica o el profesional de tu preferencia.",
      icon: "stethoscope"
    },
    {
      paso: "2",
      titulo: "Seleccioná horario",
      descripcion: "Elegí el día y la hora disponible que mejor se adapte a tu agenda.",
      icon: "calendar"
    },
    {
      paso: "3",
      titulo: "¡Listo! Confirmá",
      descripcion: "Ingresá tus datos, confirmá tu cita y descargá tu comprobante.",
      icon: "check"
    }
  ],

  // Parámetros de atención particular 
  atencionParticular: {
    habilitada: true,
    etiqueta: "Particular (Sin Cobertura)",
    descripcion: "Atención accesible para pacientes sin obra social o con planes sin convenio directo.",
    badgeTexto: "Atención Universal"
  }
};

export default clinicaConfig;

