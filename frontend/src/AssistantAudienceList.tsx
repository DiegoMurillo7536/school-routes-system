import { Component, type ContextType, type ReactNode } from "react";
import { CopyContext } from "./CopyContext";
import { AssistantIllustrationPalette as Palette } from "./constants";
import { Face } from "./StorybookParts";

/** The props of Avatar: its accessible name and the colors of the person. */
interface AvatarProps {
  accessibleName: string;
  shirtColor: string;
  skinColor: string;
  hairColor: string;
  /** Hair accessories, such as a bun. */
  children?: ReactNode;
}

/** A round portrait of one of the people in the assistant illustration. */
class Avatar extends Component<AvatarProps> {
  /** Render the backdrop, the shoulders and the face as an accessible image. */
  render() {
    const { accessibleName, shirtColor, skinColor, hairColor, children } = this.props;
    return (
      <svg
        viewBox="0 0 64 64"
        role="img"
        aria-label={accessibleName}
        className="size-16 shrink-0 overflow-hidden rounded-full"
      >
        <circle cx="32" cy="32" r="32" fill={Palette.BACKDROP} />
        <rect x="14" y="44" width="36" height="26" rx="13" fill={shirtColor} />
        <Face
          headX={32} headY={30} headRadius={15} skinColor={skinColor}
          hairPath="M17 29.4 A15 15 0 0 1 47 29.4 Q38.8 21.8 32 23.2 Q25.2 21.8 17 29.4Z"
          hairColor={hairColor}
          eyeXs={[26.8, 37.2]} eyeY={32.2} eyeRadius={1.9}
          cheekXs={[23, 41]} cheekY={36.9} cheekRadius={2.9}
          smilePath="M28.5 37 Q32 40.8 35.5 37" smileWidth={1.5}
        >
          {children}
        </Face>
      </svg>
    );
  }
}

/** The props of each person's avatar: its accessible name. */
interface PersonAvatarProps {
  accessibleName: string;
}

/** Avatar of the father. */
class FatherAvatar extends Component<PersonAvatarProps> {
  /** Render the avatar in the father's colors. */
  render() {
    return (
      <Avatar
        accessibleName={this.props.accessibleName}
        shirtColor={Palette.FATHER_SHIRT} skinColor={Palette.FATHER_SKIN} hairColor={Palette.FATHER_HAIR}
      />
    );
  }
}

/** Avatar of the route administrator. */
class AdministratorAvatar extends Component<PersonAvatarProps> {
  /** Render the avatar in the administrator's colors. */
  render() {
    return (
      <Avatar
        accessibleName={this.props.accessibleName}
        shirtColor={Palette.ADMIN_SHIRT} skinColor={Palette.ADMIN_SKIN} hairColor={Palette.ADMIN_HAIR}
      />
    );
  }
}

/** Avatar of the route monitor, who wears a bun. */
class MonitorAvatar extends Component<PersonAvatarProps> {
  /** Render the avatar in the monitor's colors, with the bun. */
  render() {
    return (
      <Avatar
        accessibleName={this.props.accessibleName}
        shirtColor={Palette.MONITOR_UNIFORM} skinColor={Palette.MONITOR_SKIN} hairColor={Palette.MONITOR_HAIR}
      >
        <circle cx="43.2" cy="16.5" r="6.3" fill={Palette.MONITOR_HAIR} />
      </Avatar>
    );
  }
}

/** List of the people who can use the assistant, each a card with an avatar, who they are and what they can ask about. */
export default class AssistantAudienceList extends Component {
  static contextType = CopyContext;
  declare context: ContextType<typeof CopyContext>;

  private static readonly HEADING_ID = "assistant-audience-heading";

  /** The avatar of each person, in the same order as the people in the page copy. */
  private static readonly AVATARS_IN_ORDER = [
    FatherAvatar,
    AdministratorAvatar,
    MonitorAvatar,
  ] as const;

  /** Render the heading that names the list, then one card per person: side by side, or stacked on narrow screens. */
  render() {
    return (
      <div className="mt-16">
        <h3
          id={AssistantAudienceList.HEADING_ID}
          className="text-center text-2xl font-semibold text-persian-blue-950"
        >
          {this.context.assistantAudienceHeading}
        </h3>
        <ul
          role="list"
          aria-labelledby={AssistantAudienceList.HEADING_ID}
          className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3"
        >
          {this.context.assistantAudience.map((person, index) => {
            const PersonAvatar = AssistantAudienceList.AVATARS_IN_ORDER[index];
            return (
              <li
                key={person.name}
                className="flex items-center gap-4 rounded-[20px] bg-white px-5 py-[18px] shadow-[0_1px_0_var(--color-sand-edge)]"
              >
                <PersonAvatar accessibleName={person.avatarName} />
                <div className="min-w-0">
                  <h4 className="text-[17px] leading-tight font-semibold text-persian-blue-950">
                    {person.name}
                  </h4>
                  <p className="mt-1 text-[15px] leading-[1.45] text-stone-600">
                    {person.scope}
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
