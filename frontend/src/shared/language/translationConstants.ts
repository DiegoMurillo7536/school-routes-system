import {
  ProductName,
  type BusColor,
  type BusFieldName,
  type BusStep,
  type SelectionTask,
  type SchoolStep,
  type Language,
  type SimulationRole,
  type StudentFieldName,
  type StudentGroup,
  type StudentRouteField,
  type StudentShift,
  type UniqueBusField,
  type UniqueStudentField,
} from "@/shared/constants";

/** User-visible copy of one process step: its label, its sentence and the accessible name of its illustration. */
interface ProcessStepCopy {
  label: string;
  text: string;
  illustration: string;
}

/** User-visible copy of one topic the assistant can answer: its name and an example question. */
interface AssistantTopicCopy {
  name: string;
  question: string;
}

/** User-visible copy of one kind of person who can use the assistant: who they are, what they can ask about and the accessible name of their avatar. */
interface AssistantPersonCopy {
  name: string;
  scope: string;
  avatarName: string;
}

/** User-visible copy of one way to record attendance: its title, its sentence and the accessible name of its illustration. */
interface AttendanceWayCopy {
  title: string;
  text: string;
  illustration: string;
}

/** User-visible copy of one way to make contact: its name and a short line about where it leads. */
interface ContactWayCopy {
  name: string;
  line: string;
}

/** User-visible copy of one choice of what to simulate: its title and what the visitor does as that. */
interface SimulationChoiceCopy {
  title: string;
  text: string;
}

/** User-visible copy of one field of the demo form: its label and the example shown while it is empty. */
export interface DemoFieldCopy {
  label: string;
  placeholder: string;
}

/** All the user-visible copy of the page in one language. Every language must provide every text, or the type check fails. */
export interface PageCopy {
  logoName: string;
  languageSwitcherName: string;
  description: string;
  heroIllustrationName: string;
  busSign: string;
  processHeading: string;
  processIntro: string;
  processSteps: readonly [
    ProcessStepCopy,
    ProcessStepCopy,
    ProcessStepCopy,
    ProcessStepCopy,
    ProcessStepCopy,
  ];
  assistantHeading: string;
  assistantIntro: string;
  assistantIllustrationName: string;
  assistantTopicsLabel: string;
  assistantTopics: readonly [
    AssistantTopicCopy,
    AssistantTopicCopy,
    AssistantTopicCopy,
  ];
  assistantAudienceHeading: string;
  assistantAudience: readonly [
    AssistantPersonCopy,
    AssistantPersonCopy,
    AssistantPersonCopy,
  ];
  attendanceHeading: string;
  attendanceIntro: string;
  attendanceWays: readonly [AttendanceWayCopy, AttendanceWayCopy];
  attendanceExportTitle: string;
  attendanceExportText: string;
  contactSignWords: readonly [string, string];
  contactHeading: string;
  contactIntro: string;
  contactIllustrationName: string;
  contactWays: readonly [ContactWayCopy, ContactWayCopy, ContactWayCopy];
  demoLink: string;
  /** The title of the page to choose what to simulate. */
  simulationHeading: string;
  /** The text below that title. */
  simulationIntro: string;
  /** The accessible name of the drawing of that page. */
  crossroadsIllustrationName: string;
  /** The word on each board of the signpost of that drawing. */
  crossroadsSigns: Readonly<Record<SimulationRole, string>>;
  /** The choice below that drawing for each role. */
  simulationChoices: Readonly<Record<SimulationRole, SimulationChoiceCopy>>;
  /** The link in the school's choice that opens its simulation. */
  schoolSimulationLink: string;
  /** The link in the route company's choice that opens its simulation. */
  companySimulationLink: string;
  /** The link of a simulation that goes back to choose what to simulate. */
  changeSimulationLink: string;
  /** The title of the school page. */
  schoolHeading: string;
  /** The field for the name of the school. */
  schoolNameField: DemoFieldCopy;
  /** The error when the name of the school belongs to another one. */
  schoolNameTaken: string;
  /** The accessible name of the switch between creating a school and choosing an existing one. */
  schoolTaskSwitchName: string;
  /** The label of each of those tasks. */
  schoolTasks: Readonly<Record<SelectionTask, string>>;
  /** The name of the list of existing schools. */
  schoolListName: string;
  /** Return how many companies and students a school of that list has. */
  schoolCounts: (companyCount: number, studentCount: number) => string;
  /** The button that shows the students of the chosen school or of the company. */
  studentsSee: string;
  /** The button that opens the checklist to change the companies of the chosen school. */
  schoolChangeCompanies: string;
  /** The button that saves the companies marked in that checklist. */
  schoolCompaniesSave: string;
  /** The button that closes that checklist without saving. */
  schoolCompaniesCancel: string;
  /** Return what the card says when the companies of that school have just been saved. */
  schoolCompaniesSaved: (schoolName: string) => string;
  /** What the card says when the companies could not be saved. */
  schoolCompaniesSavingFailed: string;
  /** What the page says when the students of the chosen school or of the company cannot be loaded. */
  studentsLoadingFailed: string;
  /** What the page says instead of the list when the schools cannot be loaded. */
  schoolsLoadingFailed: string;
  /** What the page says instead of the list while there are no schools. */
  schoolNoneYet: string;
  /** The button that opens the form to create a school while there are none. */
  schoolCreate: string;
  /** The name of each step to create a school. */
  schoolSteps: Readonly<Record<SchoolStep, string>>;
  /** The button that goes to the second step. */
  schoolContinue: string;
  /** The question that the checklist of companies answers. */
  schoolCompaniesQuestion: string;
  /** What the checklist says while it has no companies, because none has buses. */
  schoolNoCompanies: string;
  /** The error when the visitor saves the school with no company marked. */
  schoolNoCompanyMarked: string;
  /** The button below the checklist that opens the form to register a company. */
  schoolRegisterCompany: string;
  /** The same button while the checklist has no companies. */
  schoolRegisterFirstCompany: string;
  /** The button that goes back to the first step. */
  schoolBack: string;
  /** The button that creates the school. */
  schoolSave: string;
  /** What the school page says when the school could not be saved and its name is not to blame. */
  schoolSavingFailed: string;
  /** The title of the route company page. */
  demoHeading: string;
  demoNotice: string;
  /** The accessible name of the switch between the tasks of the route company page. */
  demoTaskSwitchName: string;
  /** The button of each task of the route company page. */
  demoTasks: Readonly<Record<SelectionTask, string>>;
  demoFields: Readonly<
    Record<
      "companyName" | "address" | "administratorName" | "role",
      DemoFieldCopy
    >
  >;
  /** What a field of the demo form says when its value is rejected, by reason. */
  demoFieldErrors: Readonly<Record<"required" | "nameTaken", string>>;
  /** What a field of the demo form says when its value has more characters than it accepts. */
  demoFieldTooLong: (maxCharacters: number) => string;
  demoSubmit: string;
  /** The button that closes the demo form without registering the company, where the form can be closed. */
  demoCancel: string;
  /** What the demo form says when the company could not be saved and no field is to blame. */
  demoSavingFailed: string;
  /** The title of the list of existing companies. */
  demoCompanyListName: string;
  /** The date of a company registered today. */
  demoToday: string;
  /** The date of a company registered yesterday. */
  demoYesterday: string;
  /** The button that confirms the company chosen in the list. */
  demoUseCompany: string;
  /** What the list says when the visitor confirms with no company chosen. */
  demoNoCompanyChosen: string;
  /** What the page says instead of the list when the companies cannot be loaded. */
  demoLoadingFailed: string;
  /** The button that loads the companies, or the buses of one, again after a failure. */
  demoLoadAgain: string;
  /** The heading shown instead of the list while no company is registered. */
  demoNoCompaniesHeading: string;
  /** The text below that heading. */
  demoNoCompaniesText: string;
  /** The button that leads from there to the form. */
  demoRegisterFirst: string;
  /** Return the title of the page to register a bus of that company. */
  busHeading: (companyName: string) => string;
  /** The name of each step to register a bus. */
  busSteps: Readonly<Record<BusStep, string>>;
  /** The text fields of the three steps. */
  busFields: Readonly<Record<BusFieldName, DemoFieldCopy>>;
  /** What a field says when its value belongs to another bus. */
  busFieldsTaken: Readonly<Record<UniqueBusField, string>>;
  /** The name of the group of colors for the bus. */
  busColorLabel: string;
  /** The name of each color a bus can have. */
  busColors: Readonly<Record<BusColor, string>>;
  /** The button that fills in the steps to register a bus with fake data. */
  busFakeData: string;
  /** The button that goes to the next step to register a bus. */
  busContinue: string;
  /** The button that goes back to the previous step. */
  busBack: string;
  /** The button that leaves the bus for later, in every step. */
  busLater: string;
  /** The button of the last step, which saves the bus with its conductor and its monitor. */
  busSave: string;
  /** What the last step says when the bus could not be saved and no field is to blame. */
  busSavingFailed: string;
  /** Return the title of the page with the buses of that company. */
  busListHeading: (companyName: string) => string;
  /** What that page says instead of the list when the buses cannot be loaded. */
  busLoadingFailed: string;
  /** Return what that page says when that company has no buses. */
  busNoneYet: (companyName: string) => string;
  /** The button that opens the steps to register a bus while there are none. */
  busRegister: string;
  /** The button that opens the steps to register a bus when there are some. */
  busRegisterAnother: string;
  /** Return what that page says when the bus with that plate has just been saved. */
  busSaved: (plate: string) => string;
  /** Return the title of the page to register a student of that school or company. */
  studentHeading: (ownerName: string) => string;
  /** The name of each group of fields to register a student. */
  studentGroups: Readonly<Record<StudentGroup, string>>;
  /** The text fields of both groups. */
  studentFields: Readonly<Record<StudentFieldName, DemoFieldCopy>>;
  /** What a field says when its value belongs to another student. */
  studentFieldsTaken: Readonly<Record<UniqueStudentField, string>>;
  /** The name of the group of schedules for the student. */
  studentShiftLabel: string;
  /** What that group says when no schedule is chosen. */
  studentNoShiftChosen: string;
  /** The name of each schedule a student can have. */
  studentShifts: Readonly<Record<StudentShift, string>>;
  /** The button that saves the student with its parent. */
  studentSave: string;
  /** What the form says when the student could not be saved and no field is to blame. */
  studentSavingFailed: string;
  /** Return the title of the page with the students of that school or company. */
  studentListHeading: (ownerName: string) => string;
  /** Return what that page says when that school or company has no students. */
  studentNoneYet: (ownerName: string) => string;
  /** The button that opens the page to register a student while there are none. */
  studentRegister: string;
  /** The button that opens the page to register a student when there are some. */
  studentRegisterAnother: string;
  /** Return what that page says when the student with that name has just been saved. */
  studentSaved: (studentName: string) => string;
  /** The accessible name of the drawing of the student's card. */
  studentCardIllustrationName: string;
  /** What that card shows while the student or the parent has no name. */
  studentCardNoName: string;
  /** What that card shows while the student has no course or no schedule. */
  studentCardNoDetail: string;
  /** The name of the group to choose the school and the bus of a student, which only a company has. */
  studentRouteGroup: string;
  /** The name of each field of that group, also on the student's card and in the list. */
  studentRouteFields: Readonly<Record<StudentRouteField, string>>;
  /** What each of those fields says when nothing is chosen. */
  studentRouteMissing: Readonly<Record<StudentRouteField, string>>;
  /** What each of those fields says when the chosen one is no longer of the company. */
  studentRouteRejected: Readonly<Record<StudentRouteField, string>>;
  /** What the student's card shows while a company has not chosen the school. */
  studentCardNoSchool: string;
  /** What that card shows while a company has not chosen the bus. */
  studentCardNoBus: string;
  /** The accessible name of the drawing of that card for a company. */
  studentCompanyCardIllustrationName: string;
  /** The button that goes from the students of a company to its buses. */
  studentSeeBuses: string;
  /** What the page says when the schools and the buses to choose from cannot be loaded. */
  studentOptionsFailed: string;
  /** Return the title of the page shown instead of the form while no school works with that company. */
  studentNoSchoolsHeading: (companyName: string) => string;
  /** What that page says to do. */
  studentNoSchoolsText: string;
  /** The button that goes back to the students of the company. */
  studentBackToList: string;
  /** Return the accessible name of the drawing of the students of that company beside the bus of the newest one. */
  companyStudentsIllustrationName: (companyName: string) => string;
  /** Return the accessible name of that drawing while the company has no students. */
  companyNoStudentsIllustrationName: (companyName: string) => string;
  /** Return the accessible name of the drawing of that school with those students in front of it. */
  schoolStudentsIllustrationName: (
    schoolName: string,
    studentNames: readonly string[],
  ) => string;
  /** Return the accessible name of the drawing of that school while it has no students. */
  schoolNoStudentsIllustrationName: (schoolName: string) => string;
  /** What the sign of the school shows while the school has no name. */
  defaultSchoolName: string;
  /** What the bus shows while the company has no name. */
  defaultCompanyName: string;
  /** Return the accessible name of the bus that has that company name painted on it. */
  companyBusName: (companyName: string) => string;
  /** Return the accessible name of the drawing of the school that has that name on its sign. */
  schoolIllustrationName: (schoolName: string) => string;
  footerNote: string;
}

/** The copy of the page in each language. */
export class Translations {
  static readonly BY_LANGUAGE: Readonly<Record<Language, PageCopy>> = {
    es: {
      logoName: `Logotipo de ${ProductName.FULL}`,
      languageSwitcherName: "Idioma",
      description:
        "Un sistema para organizar las rutas escolares y mantener informadas a las familias.",
      heroIllustrationName:
        "Una monitora de ruta y un niño esperan en el paradero mientras llega el bus escolar",
      busSign: "ESCOLAR",
      processHeading: "¿Cómo funciona nuestro proceso?",
      processIntro:
        "Así acompañamos a cada estudiante, desde el colegio hasta la puerta de su casa.",
      processSteps: [
        {
          label: "Paso 1",
          text: "Las personas encargadas de las rutas se registran en el sistema",
          illustration: "Un grupo de tutores se registra en el sistema",
        },
        {
          label: "Paso 2",
          text: "Los monitores recogen a los niños del colegio",
          illustration:
            "Una monitora recoge a dos niños a la salida del colegio",
        },
        {
          label: "Paso 3",
          text: "El tutor llena la asistencia",
          illustration: "Un tutor marca la asistencia en una lista",
        },
        {
          label: "Paso 4",
          text: "Se te manda una notificación a tu teléfono como padre",
          illustration:
            "Un padre recibe en su teléfono una notificación del bus escolar",
        },
        {
          label: "Paso 5 · El tesoro",
          text: "Tu hijo llegará a casa y se te enviará una notificación cuando llegue",
          illustration: "Un niño llega a casa y su madre lo recibe",
        },
      ],
      assistantHeading: "Pregúntale a tu asistente de rutas",
      assistantIntro:
        "Nuestro asistente con inteligencia artificial responde tus preguntas sobre la ruta, en tus propias palabras.",
      assistantIllustrationName:
        "Un asistente robot sonriente responde las preguntas de un padre, una monitora y un administrador de rutas",
      assistantTopicsLabel: "Puedes preguntarle por",
      assistantTopics: [
        {
          name: "La ruta y sus paradas",
          question: "“¿A qué hora pasa la ruta por mi casa?”",
        },
        {
          name: "Asistencia y llegada",
          question: "“¿Mi hijo ya llegó a casa?”",
        },
        {
          name: "Quién está a cargo",
          question: "“¿Quién es la monitora de la ruta de hoy?”",
        },
      ],
      assistantAudienceHeading: "¿Quién puede usarlo?",
      assistantAudience: [
        {
          name: "Padres y acudientes",
          scope: "Sobre la ruta de sus hijos.",
          avatarName: "Un padre",
        },
        {
          name: "Administradores de rutas",
          scope: "Sobre las rutas que gestionan.",
          avatarName: "Un administrador de rutas",
        },
        {
          name: "Monitores y tutores",
          scope: "Sobre la ruta en la que trabajan.",
          avatarName: "Una monitora",
        },
      ],
      attendanceHeading: "La asistencia, sin papeles perdidos",
      attendanceIntro:
        "Los administradores y los monitores registran quién subió y quién bajó de la ruta, de la forma que les quede más fácil.",
      attendanceWays: [
        {
          title: "Desde la web",
          text: "El monitor abre la lista de su ruta y marca a cada niño al recogerlo y al dejarlo en su parada.",
          illustration:
            "Un teléfono muestra la lista de la ruta con cada estudiante marcado como presente o ausente",
        },
        {
          title: "Con una foto de la lista",
          text: "¿La llenaste en papel? Tómale una foto y el sistema crea la asistencia por ti.",
          illustration:
            "Un teléfono toma una foto de una lista de asistencia en papel",
        },
      ],
      attendanceExportTitle: "Expórtala a Excel",
      attendanceExportText:
        "Descarga la asistencia de la ruta para enviársela al colegio cuando la necesite.",
      contactSignWords: ["ÚLTIMA", "PARADA"],
      contactHeading: "La última parada: hablemos",
      contactIntro:
        "Soy Diego Murillo, quien construyó Trayo. Escoge por dónde quieres contactarme.",
      contactIllustrationName:
        "Un letrero de paradero dice Última parada junto a un camino que lleva a tres paradas: correo, LinkedIn y portafolio",
      contactWays: [
        { name: "Correo", line: "Escríbeme un mensaje" },
        { name: "LinkedIn", line: "Mi experiencia profesional" },
        { name: "Portafolio", line: "Otros proyectos que he hecho" },
      ],
      demoLink: "Probar demo",
      simulationHeading: "¿Hacia dónde va tu ruta?",
      simulationIntro: `Prueba ${ProductName.FULL} como un colegio o como una empresa de rutas.`,
      crossroadsIllustrationName:
        "Una calle con un colegio a la izquierda, un bus escolar a la derecha y un letrero en medio que señala a los dos",
      crossroadsSigns: { school: "Colegio", company: "Empresa" },
      simulationChoices: {
        school: {
          title: "Soy un colegio",
          text: "Creo mi colegio y marco las empresas de rutas que trabajan con él.",
        },
        company: {
          title: "Soy una empresa de rutas",
          text: "Registro mi empresa o uso una que ya existe.",
        },
      },
      schoolSimulationLink: "Ir al colegio",
      companySimulationLink: "Ir a la empresa",
      changeSimulationLink: "Cambiar de simulación",
      schoolHeading: "Arma tu colegio ficticio",
      schoolNameField: {
        label: "Nombre del colegio",
        placeholder: "Ej.: Colegio Mar Azul",
      },
      schoolNameTaken: "Ya existe un colegio con este nombre",
      schoolTaskSwitchName: "Qué colegio usar",
      schoolTasks: {
        register: "Crear uno nuevo",
        choose: "Elegir uno existente",
      },
      schoolListName: "Últimos 5 colegios creados",
      /** Tell how many companies and students a school has in Spanish. */
      schoolCounts: (companyCount, studentCount) => {
        const companies = companyCount === 1 ? "empresa" : "empresas";
        const students = studentCount === 1 ? "estudiante" : "estudiantes";
        return `${companyCount} ${companies} · ${studentCount || "Sin"} ${students}`;
      },
      studentsSee: "Ver estudiantes",
      schoolChangeCompanies: "Cambiar empresas",
      schoolCompaniesSave: "Guardar empresas",
      schoolCompaniesCancel: "Cancelar",
      /** Tell that the companies of a school were saved in Spanish. */
      schoolCompaniesSaved: (schoolName) =>
        `Guardamos las empresas de ${schoolName}.`,
      schoolCompaniesSavingFailed:
        "No pudimos guardar las empresas. Inténtalo de nuevo.",
      studentsLoadingFailed:
        "No pudimos cargar los estudiantes. Inténtalo de nuevo.",
      schoolsLoadingFailed: "No pudimos cargar los colegios.",
      schoolNoneYet: "Todavía no hay colegios",
      schoolCreate: "Crear un colegio",
      schoolSteps: { school: "Colegio", companies: "Empresas" },
      schoolContinue: "Continuar",
      schoolCompaniesQuestion:
        "¿Qué empresas de rutas trabajan con el colegio?",
      schoolNoCompanies: "Todavía no hay empresas con buses.",
      schoolNoCompanyMarked: "Marca o registra al menos una empresa.",
      schoolRegisterCompany: "+ Registrar otra empresa",
      schoolRegisterFirstCompany: "+ Registrar una empresa",
      schoolBack: "Atrás",
      schoolSave: "Guardar colegio",
      schoolSavingFailed: "No pudimos guardar el colegio. Inténtalo de nuevo.",
      demoHeading: "Selecciona o registra tu empresa de rutas ficticia",
      demoNotice:
        "Es una prueba: usa datos inventados, porque otros visitantes podrán verlos.",
      demoTaskSwitchName: "Qué quieres hacer",
      demoTasks: {
        register: "Registrar una nueva",
        choose: "Elegir una existente",
      },
      demoFields: {
        companyName: {
          label: "Nombre de la empresa",
          placeholder: "Ej.: Rutas del Valle",
        },
        address: {
          label: "Dirección",
          placeholder: "Ej.: Calle 45 # 12-30",
        },
        administratorName: {
          label: "Nombre del administrador",
          placeholder: "Ej.: Laura Gómez",
        },
        role: {
          label: "Cargo",
          placeholder: "Ej.: Coordinadora",
        },
      },
      demoFieldErrors: {
        required: "Este campo es obligatorio",
        nameTaken: "Ya existe una empresa con este nombre",
      },
      /** Tell the most characters a field accepts in Spanish. */
      demoFieldTooLong: (maxCharacters) => `Máximo ${maxCharacters} caracteres`,
      demoSubmit: "Registrar empresa",
      demoCancel: "Cancelar",
      demoSavingFailed: "No pudimos guardar la empresa. Inténtalo de nuevo.",
      demoCompanyListName: "Últimas 5 empresas registradas",
      demoToday: "Hoy",
      demoYesterday: "Ayer",
      demoUseCompany: "Usar esta empresa",
      demoNoCompanyChosen: "Elige una empresa de la lista",
      demoLoadingFailed: "No pudimos cargar las empresas.",
      demoLoadAgain: "Intentar de nuevo",
      demoNoCompaniesHeading: "Todavía no hay empresas",
      demoNoCompaniesText: "Registra la primera y aparecerá aquí.",
      demoRegisterFirst: "Registrar una empresa",
      /** Title the page to register a bus in Spanish. */
      busHeading: (companyName) => `Registra un bus de ${companyName}`,
      busSteps: { bus: "Bus", conductor: "Conductor", monitor: "Monitor" },
      busFields: {
        plate: { label: "Placa", placeholder: "Ej.: TRY 215" },
        model: { label: "Modelo", placeholder: "Ej.: Chevrolet NKR 2022" },
        "conductor.name": {
          label: "Nombre completo",
          placeholder: "Ej.: Hernán Pardo",
        },
        "conductor.document": {
          label: "Documento",
          placeholder: "Ej.: 1020555014",
        },
        "conductor.phone": {
          label: "Teléfono",
          placeholder: "Ej.: 300 555 0142",
        },
        "conductor.license_number": {
          label: "Número de licencia",
          placeholder: "Ej.: LC-204518",
        },
        "monitor.name": {
          label: "Nombre completo",
          placeholder: "Ej.: Paula Nieto",
        },
        "monitor.document": {
          label: "Documento",
          placeholder: "Ej.: 1020555031",
        },
        "monitor.phone": {
          label: "Teléfono",
          placeholder: "Ej.: 300 555 0178",
        },
      },
      busColorLabel: "Color",
      busFieldsTaken: {
        plate: "Ya existe un bus con esta placa",
        "conductor.document": "Ya existe un conductor con este documento",
        "monitor.document": "Ya existe un monitor con este documento",
      },
      busColors: {
        yellow: "Amarillo",
        white: "Blanco",
        blue: "Azul",
        green: "Verde",
        orange: "Naranja",
      },
      busFakeData: "Llenar con datos de prueba",
      busContinue: "Continuar",
      busBack: "Atrás",
      busLater: "Hacerlo después",
      busSave: "Guardar bus",
      busSavingFailed: "No pudimos guardar el bus. Inténtalo de nuevo.",
      /** Title the page with the buses of a company in Spanish. */
      busListHeading: (companyName) => `Los buses de ${companyName}`,
      busLoadingFailed: "No pudimos cargar los buses.",
      /** Tell that a company has no buses in Spanish. */
      busNoneYet: (companyName) => `${companyName} todavía no tiene buses`,
      busRegister: "Registrar un bus",
      busRegisterAnother: "Registrar otro bus",
      /** Tell that a bus was saved in Spanish. */
      busSaved: (plate) => `Guardamos el bus ${plate}.`,
      /** Title the page to register a student in Spanish. */
      studentHeading: (ownerName) => `Registra un estudiante de ${ownerName}`,
      studentGroups: { student: "Estudiante", parent: "Acudiente" },
      studentFields: {
        "student.name": {
          label: "Nombre completo",
          placeholder: "Ej.: Sara Molina",
        },
        "student.document": {
          label: "Documento",
          placeholder: "Ej.: 9912345678",
        },
        "student.course": { label: "Curso", placeholder: "Ej.: 4.º B" },
        "parent.name": {
          label: "Nombre completo",
          placeholder: "Ej.: Lucía Molina",
        },
        "parent.phone": { label: "Teléfono", placeholder: "Ej.: 300 555 0142" },
        "parent.document": {
          label: "Documento",
          placeholder: "Ej.: 9987654321",
        },
      },
      studentFieldsTaken: {
        "student.document": "Ya existe un estudiante con este documento",
      },
      studentShiftLabel: "Jornada",
      studentNoShiftChosen: "Elige una jornada",
      studentShifts: {
        morning: "Mañana",
        afternoon: "Tarde",
        full_day: "Única",
      },
      studentSave: "Guardar estudiante",
      studentSavingFailed:
        "No pudimos guardar el estudiante. Inténtalo de nuevo.",
      /** Title the page with the students of a school or a company in Spanish. */
      studentListHeading: (ownerName) => `Los estudiantes de ${ownerName}`,
      /** Tell that a school or a company has no students in Spanish. */
      studentNoneYet: (ownerName) =>
        `${ownerName} todavía no tiene estudiantes`,
      studentRegister: "Registrar un estudiante",
      studentRegisterAnother: "Registrar otro estudiante",
      /** Tell that a student was saved in Spanish. */
      studentSaved: (studentName) => `Guardamos a ${studentName}.`,
      studentCardIllustrationName:
        "El carné del estudiante, con su nombre, su curso, su jornada y su acudiente",
      studentCardNoName: "Sin nombre aún",
      studentCardNoDetail: "—",
      studentRouteGroup: "Su ruta",
      studentRouteFields: { school: "Colegio", bus: "Bus" },
      studentRouteMissing: {
        school: "Elige el colegio.",
        bus: "Elige el bus.",
      },
      studentRouteRejected: {
        school: "Este colegio ya no trabaja con la empresa. Elige otro.",
        bus: "Este bus ya no es de la empresa. Elige otro.",
      },
      studentCardNoSchool: "Su colegio",
      studentCardNoBus: "Sin bus aún",
      studentCompanyCardIllustrationName:
        "El carné del estudiante, con su colegio, su nombre, su curso, su jornada, su acudiente y su bus",
      studentSeeBuses: "Ver buses",
      studentOptionsFailed: "No pudimos cargar los colegios y los buses.",
      /** Tell that no school works with a company in Spanish. */
      studentNoSchoolsHeading: (companyName) =>
        `Ningún colegio trabaja todavía con ${companyName}`,
      studentNoSchoolsText:
        "Primero, un colegio tiene que elegir esta empresa.",
      studentBackToList: "Volver a los estudiantes",
      /** Name the drawing of the students of a company in Spanish. */
      companyStudentsIllustrationName: (companyName) =>
        `Los estudiantes de ${companyName} junto a su bus`,
      /** Name the drawing of a company without students in Spanish. */
      companyNoStudentsIllustrationName: (companyName) =>
        `Un bus de ${companyName}, sin estudiantes todavía`,
      /** Name the drawing of the school with its students in Spanish. */
      schoolStudentsIllustrationName: (schoolName, studentNames) =>
        `${schoolName} y sus estudiantes: ${studentNames.join(", ")}`,
      /** Name the drawing of the school without students in Spanish. */
      schoolNoStudentsIllustrationName: (schoolName) =>
        `${schoolName}, sin estudiantes todavía`,
      defaultSchoolName: "Tu colegio",
      defaultCompanyName: "Tu empresa",
      /** Name the bus in Spanish. */
      companyBusName: (companyName) =>
        `Bus escolar con el nombre "${companyName}" pintado`,
      /** Name the drawing of the school in Spanish. */
      schoolIllustrationName: (schoolName) =>
        `Colegio con el nombre "${schoolName}" en su letrero`,
      footerNote: `${ProductName.FULL} · Transporte escolar organizado`,
    },
    en: {
      logoName: `${ProductName.FULL} logo`,
      languageSwitcherName: "Language",
      description:
        "A system to organize school routes and keep families informed.",
      heroIllustrationName:
        "A route monitor and a child wait at the bus stop as the school bus arrives",
      busSign: "SCHOOL",
      processHeading: "How does our process work?",
      processIntro:
        "This is how we accompany each student, from school to their front door.",
      processSteps: [
        {
          label: "Step 1",
          text: "The people in charge of the routes sign up in the system",
          illustration: "A group of tutors signs up in the system",
        },
        {
          label: "Step 2",
          text: "The monitors pick up the children from school",
          illustration: "A monitor picks up two children as they leave school",
        },
        {
          label: "Step 3",
          text: "The tutor takes attendance",
          illustration: "A tutor marks attendance on a list",
        },
        {
          label: "Step 4",
          text: "As a parent, you get a notification on your phone",
          illustration:
            "A father gets a notification from the school bus on his phone",
        },
        {
          label: "Step 5 · The treasure",
          text: "Your child gets home, and you get a notification when they arrive",
          illustration: "A child gets home and is welcomed by his mother",
        },
      ],
      assistantHeading: "Ask your route assistant",
      assistantIntro:
        "Our AI assistant answers your questions about the route, asked in your own words.",
      assistantIllustrationName:
        "A smiling robot assistant answers questions from a father, a monitor and a route administrator",
      assistantTopicsLabel: "You can ask about",
      assistantTopics: [
        {
          name: "The route and its stops",
          question: "“What time does the bus come by my house?”",
        },
        {
          name: "Attendance and arrival",
          question: "“Is my child home yet?”",
        },
        {
          name: "Who is in charge",
          question: "“Who is the monitor on today's route?”",
        },
      ],
      assistantAudienceHeading: "Who can use it?",
      assistantAudience: [
        {
          name: "Parents and guardians",
          scope: "About their children's route.",
          avatarName: "A father",
        },
        {
          name: "Route administrators",
          scope: "About the routes they manage.",
          avatarName: "A route administrator",
        },
        {
          name: "Monitors and tutors",
          scope: "About the route they work on.",
          avatarName: "A monitor",
        },
      ],
      attendanceHeading: "Attendance, with no lost papers",
      attendanceIntro:
        "Administrators and monitors record who got on and off the bus, in whichever way is easiest for them.",
      attendanceWays: [
        {
          title: "On the web",
          text: "The monitor opens the route's list and checks off each child at pickup and at their stop.",
          illustration:
            "A phone shows the route's list, with each student marked present or absent",
        },
        {
          title: "With a photo of the list",
          text: "Filled it in on paper? Take a photo and the system creates the attendance for you.",
          illustration: "A phone takes a photo of a paper attendance list",
        },
      ],
      attendanceExportTitle: "Export it to Excel",
      attendanceExportText:
        "Download the route's attendance to send it to the school whenever it asks.",
      contactSignWords: ["LAST", "STOP"],
      contactHeading: "Last stop: let's talk",
      contactIntro:
        "I'm Diego Murillo, and I built Trayo. Choose how you'd like to reach me.",
      contactIllustrationName:
        "A bus stop sign reads Last stop beside a road that leads to three stops: email, LinkedIn and portfolio",
      contactWays: [
        { name: "Email", line: "Send me a message" },
        { name: "LinkedIn", line: "My professional experience" },
        { name: "Portfolio", line: "Other projects I've built" },
      ],
      demoLink: "Try demo",
      simulationHeading: "Where is your route headed?",
      simulationIntro: `Try ${ProductName.FULL} as a school or as a route company.`,
      crossroadsIllustrationName:
        "A street with a school on the left, a school bus on the right and a signpost between them that points to both",
      crossroadsSigns: { school: "School", company: "Company" },
      simulationChoices: {
        school: {
          title: "I'm a school",
          text: "I create my school and select the route companies that work with it.",
        },
        company: {
          title: "I'm a route company",
          text: "I register my company or use one that already exists.",
        },
      },
      schoolSimulationLink: "Go to the school",
      companySimulationLink: "Go to the company",
      changeSimulationLink: "Change simulation",
      schoolHeading: "Build your fake school",
      schoolNameField: {
        label: "School name",
        placeholder: "E.g. Blue Sea School",
      },
      schoolNameTaken: "A school with this name already exists",
      schoolTaskSwitchName: "Which school to use",
      schoolTasks: {
        register: "Create a new one",
        choose: "Choose an existing one",
      },
      schoolListName: "Last 5 schools created",
      /** Tell how many companies and students a school has in English. */
      schoolCounts: (companyCount, studentCount) => {
        const companies = companyCount === 1 ? "company" : "companies";
        const students = studentCount === 1 ? "student" : "students";
        return `${companyCount} ${companies} · ${studentCount || "No"} ${students}`;
      },
      studentsSee: "See students",
      schoolChangeCompanies: "Change companies",
      schoolCompaniesSave: "Save companies",
      schoolCompaniesCancel: "Cancel",
      /** Tell that the companies of a school were saved in English. */
      schoolCompaniesSaved: (schoolName) =>
        `We saved the companies of ${schoolName}.`,
      schoolCompaniesSavingFailed:
        "We couldn't save the companies. Please try again.",
      studentsLoadingFailed: "We couldn't load the students. Please try again.",
      schoolsLoadingFailed: "We couldn't load the schools.",
      schoolNoneYet: "There are no schools yet",
      schoolCreate: "Create a school",
      schoolSteps: { school: "School", companies: "Companies" },
      schoolContinue: "Continue",
      schoolCompaniesQuestion: "Which route companies work with the school?",
      schoolNoCompanies: "There are no companies with buses yet.",
      schoolNoCompanyMarked: "Mark or register at least one company.",
      schoolRegisterCompany: "+ Register another company",
      schoolRegisterFirstCompany: "+ Register a company",
      schoolBack: "Back",
      schoolSave: "Save school",
      schoolSavingFailed: "We couldn't save the school. Please try again.",
      demoHeading: "Choose or register your fake route company",
      demoNotice:
        "This is a demo: use made-up data, because other visitors will be able to see it.",
      demoTaskSwitchName: "What you want to do",
      demoTasks: {
        register: "Register a new one",
        choose: "Choose an existing one",
      },
      demoFields: {
        companyName: {
          label: "Company name",
          placeholder: "E.g. Valley Routes",
        },
        address: {
          label: "Address",
          placeholder: "E.g. 45 Oak Street",
        },
        administratorName: {
          label: "Administrator's name",
          placeholder: "E.g. Laura Gomez",
        },
        role: {
          label: "Role",
          placeholder: "E.g. Coordinator",
        },
      },
      demoFieldErrors: {
        required: "This field is required",
        nameTaken: "A company with this name already exists",
      },
      /** Tell the most characters a field accepts in English. */
      demoFieldTooLong: (maxCharacters) => `Maximum ${maxCharacters} characters`,
      demoSubmit: "Register company",
      demoCancel: "Cancel",
      demoSavingFailed: "We couldn't save the company. Please try again.",
      demoCompanyListName: "Last 5 registered companies",
      demoToday: "Today",
      demoYesterday: "Yesterday",
      demoUseCompany: "Use this company",
      demoNoCompanyChosen: "Choose a company from the list",
      demoLoadingFailed: "We couldn't load the companies.",
      demoLoadAgain: "Try again",
      demoNoCompaniesHeading: "There are no companies yet",
      demoNoCompaniesText: "Register the first one and it will appear here.",
      demoRegisterFirst: "Register a company",
      /** Title the page to register a bus in English. */
      busHeading: (companyName) => `Register a bus for ${companyName}`,
      busSteps: { bus: "Bus", conductor: "Driver", monitor: "Monitor" },
      busFields: {
        plate: { label: "Plate", placeholder: "E.g. TRY 215" },
        model: { label: "Model", placeholder: "E.g. Chevrolet NKR 2022" },
        "conductor.name": {
          label: "Full name",
          placeholder: "E.g. Hernán Pardo",
        },
        "conductor.document": {
          label: "ID document",
          placeholder: "E.g. 1020555014",
        },
        "conductor.phone": { label: "Phone", placeholder: "E.g. 300 555 0142" },
        "conductor.license_number": {
          label: "License number",
          placeholder: "E.g. LC-204518",
        },
        "monitor.name": { label: "Full name", placeholder: "E.g. Paula Nieto" },
        "monitor.document": {
          label: "ID document",
          placeholder: "E.g. 1020555031",
        },
        "monitor.phone": { label: "Phone", placeholder: "E.g. 300 555 0178" },
      },
      busColorLabel: "Color",
      busFieldsTaken: {
        plate: "A bus with this plate already exists",
        "conductor.document": "A driver with this document already exists",
        "monitor.document": "A monitor with this document already exists",
      },
      busColors: {
        yellow: "Yellow",
        white: "White",
        blue: "Blue",
        green: "Green",
        orange: "Orange",
      },
      busFakeData: "Fill with test data",
      busContinue: "Continue",
      busBack: "Back",
      busLater: "Do it later",
      busSave: "Save bus",
      busSavingFailed: "We couldn't save the bus. Please try again.",
      /** Title the page with the buses of a company in English. */
      busListHeading: (companyName) => `The buses of ${companyName}`,
      busLoadingFailed: "We couldn't load the buses.",
      /** Tell that a company has no buses in English. */
      busNoneYet: (companyName) => `${companyName} has no buses yet`,
      busRegister: "Register a bus",
      busRegisterAnother: "Register another bus",
      /** Tell that a bus was saved in English. */
      busSaved: (plate) => `We saved the bus ${plate}.`,
      /** Title the page to register a student in English. */
      studentHeading: (ownerName) => `Register a student of ${ownerName}`,
      studentGroups: { student: "Student", parent: "Parent" },
      studentFields: {
        "student.name": {
          label: "Full name",
          placeholder: "E.g. Sara Molina",
        },
        "student.document": {
          label: "ID document",
          placeholder: "E.g. 9912345678",
        },
        "student.course": { label: "Grade", placeholder: "E.g. 4B" },
        "parent.name": {
          label: "Full name",
          placeholder: "E.g. Lucía Molina",
        },
        "parent.phone": { label: "Phone", placeholder: "E.g. 300 555 0142" },
        "parent.document": {
          label: "ID document",
          placeholder: "E.g. 9987654321",
        },
      },
      studentFieldsTaken: {
        "student.document": "A student with this document already exists",
      },
      studentShiftLabel: "Schedule",
      studentNoShiftChosen: "Choose a schedule",
      studentShifts: {
        morning: "Morning",
        afternoon: "Afternoon",
        full_day: "Full day",
      },
      studentSave: "Save student",
      studentSavingFailed: "We couldn't save the student. Please try again.",
      /** Title the page with the students of a school or a company in English. */
      studentListHeading: (ownerName) => `The students of ${ownerName}`,
      /** Tell that a school or a company has no students in English. */
      studentNoneYet: (ownerName) => `${ownerName} has no students yet`,
      studentRegister: "Register a student",
      studentRegisterAnother: "Register another student",
      /** Tell that a student was saved in English. */
      studentSaved: (studentName) => `${studentName} was saved.`,
      studentCardIllustrationName:
        "The student's card, with their name, their grade, their schedule and their parent",
      studentCardNoName: "No name yet",
      studentCardNoDetail: "—",
      studentRouteGroup: "Their route",
      studentRouteFields: { school: "School", bus: "Bus" },
      studentRouteMissing: {
        school: "Choose the school.",
        bus: "Choose the bus.",
      },
      studentRouteRejected: {
        school:
          "This school no longer works with the company. Choose another one.",
        bus: "This bus no longer belongs to the company. Choose another one.",
      },
      studentCardNoSchool: "Their school",
      studentCardNoBus: "No bus yet",
      studentCompanyCardIllustrationName:
        "The student's card, with their school, their name, their grade, their schedule, their parent and their bus",
      studentSeeBuses: "See buses",
      studentOptionsFailed: "We couldn't load the schools and the buses.",
      /** Tell that no school works with a company in English. */
      studentNoSchoolsHeading: (companyName) =>
        `No school works with ${companyName} yet`,
      studentNoSchoolsText: "First, a school has to choose this company.",
      studentBackToList: "Back to the students",
      /** Name the drawing of the students of a company in English. */
      companyStudentsIllustrationName: (companyName) =>
        `The students of ${companyName} next to their bus`,
      /** Name the drawing of a company without students in English. */
      companyNoStudentsIllustrationName: (companyName) =>
        `A bus of ${companyName}, with no students yet`,
      /** Name the drawing of the school with its students in English. */
      schoolStudentsIllustrationName: (schoolName, studentNames) =>
        `${schoolName} and its students: ${studentNames.join(", ")}`,
      /** Name the drawing of the school without students in English. */
      schoolNoStudentsIllustrationName: (schoolName) =>
        `${schoolName}, with no students yet`,
      defaultSchoolName: "Your school",
      defaultCompanyName: "Your company",
      /** Name the bus in English. */
      companyBusName: (companyName) =>
        `School bus with the name "${companyName}" painted on it`,
      /** Name the drawing of the school in English. */
      schoolIllustrationName: (schoolName) =>
        `School with the name "${schoolName}" on its sign`,
      footerNote: `${ProductName.FULL} · Organized school transport`,
    },
  };
}
