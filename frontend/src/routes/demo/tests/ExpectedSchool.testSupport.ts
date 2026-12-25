/** The link that opens the school simulation and what its page first shows in each language, written out independently of the production constants. */
export class ExpectedSchoolPage {
  static readonly PATH = "/demo/school";
  static readonly SPANISH = {
    link: "Ir al colegio",
    title: "Arma tu colegio ficticio",
    nameField: "Nombre del colegio",
  };
  static readonly ENGLISH = {
    link: "Go to the school",
    title: "Build your fake school",
    nameField: "School name",
  };
}
