import { AVATAR_FACES } from "./avatarFaces";

const sizes = {
  xs: "h-6 w-6",
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-14 w-14",
} as const;

interface Props {
  /** Shown as the image description. */
  name: string;
  /** Picks the placeholder face, so a person always gets the same one. Falls back to the name. */
  seed?: string;
  /** A real photo. When set, it replaces the placeholder. */
  photoUrl?: string | null;
  size?: keyof typeof sizes;
  className?: string;
}

/** Same text always gives the same number, so the face never changes between visits. */
function hash(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}

/** A person's photo, or a built-in illustrated face until a photo exists. */
function Avatar({ name, seed, photoUrl, size = "sm", className = "" }: Props) {
  const box = `${sizes[size]} shrink-0 overflow-hidden rounded-full ring-2 ring-surface ${className}`;

  if (photoUrl) {
    return <img src={photoUrl} alt={name} className={`${box} object-cover`} />;
  }

  const face = AVATAR_FACES[hash(seed || name) % AVATAR_FACES.length];

  return (
    <svg viewBox="0 0 40 40" role="img" aria-label={name} className={box}>
      <rect width="40" height="40" fill={face.background} />
      <path d="M7 40c1.4-7 6.4-10.6 13-10.6S31.6 33 33 40z" fill={face.shirt} />
      <rect x="17" y="24" width="6" height="6" rx="2" fill={face.skin} />
      <ellipse cx="20" cy="18.4" rx="7.4" ry="8.4" fill={face.skin} />
      <path d={face.hairPath} fill={face.hair} />
    </svg>
  );
}

export default Avatar;
