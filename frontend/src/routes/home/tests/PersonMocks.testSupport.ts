/** The people of the home page's drawings, with today's colors written out independently of the production constants. */
export class PersonMocks {
  /** Where every piece is drawn: its place in the scene is not compared. */
  static readonly PLACE = { x: 0, y: 0 };
  static readonly ADULT = { ...PersonMocks.PLACE, trousersColor: "#18174F" };
  static readonly CHILD = {
    ...PersonMocks.PLACE,
    figure: "child",
    trousersColor: "#1E3A8A",
  } as const;
  static readonly LIGHT_BROWN = { skinColor: "#F1C27D", hairColor: "#7C4A1E" };
  static readonly DEEP_BLACK = { skinColor: "#8D5524", hairColor: "#111827" };
  static readonly MONITOR = {
    ...PersonMocks.ADULT,
    skinColor: "#E0AC69",
    hairColor: "#5B3A1A",
  };
}
