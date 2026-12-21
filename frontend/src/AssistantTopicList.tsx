import { Component, type ContextType, type ReactNode } from "react";
import { CopyContext } from "./CopyContext";

/** The props of TopicIcon: the classes that color its square and the shapes drawn in it. */
interface TopicIconProps {
  colorClasses: string;
  children: ReactNode;
}

/** A decorative icon centered in a colored rounded square. */
class TopicIcon extends Component<TopicIconProps> {
  /** Render the square and the icon, hidden from assistive technology. */
  render() {
    const { colorClasses, children } = this.props;
    return (
      <span
        aria-hidden="true"
        className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${colorClasses}`}
      >
        <svg viewBox="0 0 32 32" className="size-7" fill="none">
          {children}
        </svg>
      </span>
    );
  }
}

/** Icon of the route topic: a dashed route that ends in a map pin. */
class RouteIcon extends Component {
  /** Render the route, its starting point and the pin. */
  render() {
    return (
      <TopicIcon colorClasses="bg-persian-blue-100 text-persian-blue-600">
        <path d="M6 18 Q12 6 16 14 T26 8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="3 3" />
        <circle cx="6" cy="18" r="3" fill="currentColor" />
        <path d="M26 2 a5 5 0 0 1 5 5 c0 4 -5 9 -5 9 s-5 -5 -5 -9 a5 5 0 0 1 5 -5z" fill="currentColor" />
      </TopicIcon>
    );
  }
}

/** Icon of the attendance topic: a check mark in a rounded outline. */
class AttendanceIcon extends Component {
  /** Render the outline and the check mark. */
  render() {
    return (
      <TopicIcon colorClasses="bg-green-100 text-treasure">
        <path d="M4 16 Q4 4 16 4 Q28 4 28 16 Q28 28 16 28 Q4 28 4 16Z" stroke="currentColor" strokeWidth="2.4" />
        <path d="M10 16 l4 4 l8 -9" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </TopicIcon>
    );
  }
}

/** Icon of the topic about who is in charge: a person with a badge. */
class PersonInChargeIcon extends Component {
  /** Render the head, the shoulders and the badge. */
  render() {
    return (
      <TopicIcon colorClasses="bg-amber-100 text-clay">
        <circle cx="16" cy="10" r="6" stroke="currentColor" strokeWidth="2.4" />
        <path d="M5 28 Q5 18 16 18 Q27 18 27 28" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="13" y="21" width="6" height="5" rx="1" fill="currentColor" />
      </TopicIcon>
    );
  }
}

/** List of the topics the assistant can answer, each a card with an icon, its name and an example question. */
export default class AssistantTopicList extends Component {
  static contextType = CopyContext;
  declare context: ContextType<typeof CopyContext>;

  private static readonly LABEL_ID = "assistant-topics-label";

  /** The icon of each topic, in the same order as the topics in the page copy. */
  private static readonly ICONS_IN_ORDER = [
    RouteIcon,
    AttendanceIcon,
    PersonInChargeIcon,
  ] as const;

  /** Render the label that names the list, then one card per topic. */
  render() {
    return (
      <div>
        <p
          id={AssistantTopicList.LABEL_ID}
          className="mb-4 text-[13px] font-semibold tracking-[0.08em] text-clay uppercase"
        >
          {this.context.assistantTopicsLabel}
        </p>
        <ul
          role="list"
          aria-labelledby={AssistantTopicList.LABEL_ID}
          className="flex flex-col gap-4"
        >
          {this.context.assistantTopics.map((topic, index) => {
            const Icon = AssistantTopicList.ICONS_IN_ORDER[index];
            return (
              <li
                key={topic.name}
                className="flex items-start gap-4 rounded-[20px] bg-white p-5 shadow-[0_1px_0_var(--color-sand-edge)]"
              >
                <Icon />
                <div className="min-w-0">
                  <h3 className="text-[19px] leading-tight font-semibold text-persian-blue-950">
                    {topic.name}
                  </h3>
                  <p className="mt-2.5 w-fit rounded-2xl rounded-bl-sm bg-persian-blue-50 px-3.5 py-2.5 text-[15px] leading-[1.45] text-persian-blue-900">
                    {topic.question}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }
}
