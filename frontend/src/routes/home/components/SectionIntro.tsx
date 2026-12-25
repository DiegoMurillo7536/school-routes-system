import { Component } from "react";

/** The props of SectionIntro: the section heading and the line that introduces it. */
interface SectionIntroProps {
  heading: string;
  intro: string;
}

/** Centered level-2 heading of a page section with its intro line below. */
export default class SectionIntro extends Component<SectionIntroProps> {
  /** Render the heading and the intro line. */
  render() {
    const { heading, intro } = this.props;
    return (
      <>
        <h2 className="text-center text-3xl font-bold text-brand-950 md:text-4xl md:leading-tight">
          {heading}
        </h2>
        <p className="mx-auto mt-3 max-w-[580px] text-center text-lg leading-relaxed text-balance text-slate-600">
          {intro}
        </p>
      </>
    );
  }
}
