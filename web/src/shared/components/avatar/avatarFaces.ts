// Built-in placeholder faces, used until people have real photos.
// Each face is a background tint, a skin tone and a hair shape.

export interface AvatarFace {
  background: string;
  skin: string;
  hair: string;
  /** SVG path of the hair, drawn over the head (viewBox 0 0 40 40). */
  hairPath: string;
  shirt: string;
}

const SHORT_HAIR = "M12 16c0-6 3.6-9 8-9s8 3 8 9c-1.2-2.6-3.8-4.2-8-4.2S13.2 13.4 12 16z";
const SIDE_PART = "M11.6 17c-.4-6.6 3.4-10 8.6-10 4.6 0 8.4 2.8 8.2 9-2.6-3.4-7-4.6-11.2-3.2-2 .7-3.6 2.4-5.6 4.2z";
const LONG_HAIR = "M10.8 26c-1.6-8.6-.6-19 9.2-19s10.8 10.4 9.2 19c-1-1.6-1.6-4-1.8-7-1.8-3.2-4.2-5-7.4-5s-5.6 1.8-7.4 5c-.2 3-.8 5.4-1.8 7z";
const BUN = "M16.6 6.4a3.4 3.4 0 1 1 6.8 0c3 .9 4.8 3.6 4.6 8.4-1.4-2.4-4-3.8-8-3.8s-6.6 1.4-8 3.8c-.2-4.8 1.6-7.5 4.6-8.4z";
const CURLY = "M11.4 16.4c-1.6-2.2-.4-5.4 2.2-5.8.4-2.6 3.4-4 5.6-2.6 1.8-1.6 4.8-1 5.6 1.2 2.6.2 3.8 3.4 2 5.4.6 1.2.4 2.4-.4 3.2-1.2-3.4-4-5.2-6.4-5.2s-6 1.8-7.2 5.2c-.8-.4-1.4-.8-1.4-1.4z";
const BALD = "M13 14.6c1.2-3.4 4-5.4 7-5.4s5.8 2 7 5.4c-2-1.6-4.4-2.4-7-2.4s-5 .8-7 2.4z";

export const AVATAR_FACES: AvatarFace[] = [
  { background: "#dfe6f5", skin: "#c68863", hair: "#2b2220", hairPath: SHORT_HAIR, shirt: "#5b6f9e" },
  { background: "#f3e3d8", skin: "#8d5a3c", hair: "#1d1715", hairPath: LONG_HAIR, shirt: "#a36b5a" },
  { background: "#dcece3", skin: "#e0ad8a", hair: "#5a3a26", hairPath: SIDE_PART, shirt: "#5e8a72" },
  { background: "#ece3f3", skin: "#a86d4b", hair: "#231b19", hairPath: BUN, shirt: "#7d6a9e" },
  { background: "#f5ecd6", skin: "#6e4630", hair: "#151110", hairPath: CURLY, shirt: "#a08850" },
  { background: "#e2e8ec", skin: "#d39a76", hair: "#6b5b52", hairPath: BALD, shirt: "#5f7584" },
];
