import { Component } from "react";
import { type StudentLook } from "@/routes/demo/constants";
import Person from "@/shared/drawings/Person";
import { type PlacementProps } from "@/shared/drawings/PlacedPiece";

/** What the drawing of the student needs: their place, their look and whether they raise a hand to greet. */
interface StudentFigureProps extends PlacementProps {
  look: StudentLook;
  greeting?: boolean;
}

/** A student standing with a backpack, to place in any scene as a Person. */
export default class StudentFigure extends Component<StudentFigureProps> {
  /** Render the child with the arms down, or with one up to greet. */
  render() {
    const { x, y, scale, look, greeting = false } = this.props;
    return (
      <Person
        {...look} figure="child" x={x} y={y} scale={scale}
        leftHand={[-10.5, -12]} rightHand={greeting ? [14.5, -35] : [10.5, -12]}
      />
    );
  }
}
