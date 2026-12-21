import { HomeAnimationState, ProductName } from "./constants";
import "./HomeAnimations.css";
import HeroIllustration from "./HeroIllustration";
import LocalizedComponent from "./LocalizedComponent";

/** Introduction with the system name, its description and the bus stop illustration. */
export default class Hero extends LocalizedComponent {
  /** Render the hero section: centered text above the illustration in a light-blue panel. */
  render() {
    return (
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-6 pt-12 pb-18">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl leading-tight font-bold tracking-tight text-balance text-persian-blue-950 sm:text-5xl md:text-6xl">
              {ProductName.FULL}
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg text-slate-600 sm:text-xl">
              {this.copy.description}
            </p>
          </div>
          <div
            className="home-hero-animation mt-12 overflow-hidden rounded-[28px] bg-sky-100"
            {...{ [HomeAnimationState.ATTRIBUTE]: HomeAnimationState.PLAYING }}
          >
            <HeroIllustration />
          </div>
        </div>
      </section>
    );
  }
}
