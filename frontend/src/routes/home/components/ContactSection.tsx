import ContactIllustration from "@/routes/home/components/ContactIllustration";
import ContactWayList from "@/routes/home/components/ContactWayList";
import LocalizedComponent from "@/shared/language/LocalizedComponent";

/** Section that introduces the person who built the system and invites visitors to get in touch with that person. */
export default class ContactSection extends LocalizedComponent {
  /** Render the illustration and, beside it on wide screens or below it on narrow ones, the contact heading, its intro and the ways to make contact on a light green background. */
  render() {
    return (
      <section className="bg-meadow">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 pt-18 pb-20 md:grid-cols-2">
          <ContactIllustration />
          <div>
            <h2 className="text-3xl font-bold text-persian-blue-950 md:text-[40px] md:leading-tight">
              {this.copy.contactHeading}
            </h2>
            <p className="mt-3.5 text-[17px] leading-relaxed text-slate-700">
              {this.copy.contactIntro}
            </p>
            <ContactWayList />
          </div>
        </div>
      </section>
    );
  }
}
