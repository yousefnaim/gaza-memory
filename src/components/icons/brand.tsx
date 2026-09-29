import { cn } from "@/lib/utils";

/*
 * Icons from the Figma auth screens that aren't part of the Iconly set
 * (exported from Figma as-is). Monochrome ones use `currentColor`;
 * the Google mark keeps its brand colors.
 */

type SvgProps = Omit<React.ComponentProps<"svg">, "children" | "viewBox"> & { size?: number };

/** Figma "flat-color-icons:google" (node 99:9488). */
export function GoogleIcon({ size = 24, className, ...props }: SvgProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden
      className={cn("shrink-0", className)}
      {...props}
    >
      <path
        d="M21.8055 10.0415H21V10H12V14H17.6515C16.827 16.3285 14.6115 18 12 18C8.6865 18 6 15.3135 6 12C6 8.6865 8.6865 6 12 6C13.5295 6 14.921 6.577 15.9805 7.5195L18.809 4.691C17.023 3.0265 14.634 2 12 2C6.4775 2 2 6.4775 2 12C2 17.5225 6.4775 22 12 22C17.5225 22 22 17.5225 22 12C22 11.3295 21.931 10.675 21.8055 10.0415Z"
        fill="#FFC107"
      />
      <path
        d="M3.153 7.3455L6.4385 9.755C7.3275 7.554 9.4805 6 12 6C13.5295 6 14.921 6.577 15.9805 7.5195L18.809 4.691C17.023 3.0265 14.634 2 12 2C8.159 2 4.828 4.1685 3.153 7.3455Z"
        fill="#FF3D00"
      />
      <path
        d="M12 22C14.583 22 16.93 21.0115 18.7045 19.404L15.6095 16.785C14.5719 17.5745 13.3038 18.0014 12 18C9.399 18 7.1905 16.3415 6.3585 14.027L3.0975 16.5395C4.7525 19.778 8.1135 22 12 22Z"
        fill="#4CAF50"
      />
      <path
        d="M21.8055 10.0415H21V10H12V14H17.6515C17.2571 15.1082 16.5467 16.0766 15.608 16.7855L15.6095 16.7845L18.7045 19.4035C18.4855 19.6025 22 17 22 12C22 11.3295 21.931 10.675 21.8055 10.0415Z"
        fill="#1976D2"
      />
    </svg>
  );
}

/** Figma "paperclip" (node 99:10189). */
export function PaperclipIcon({ size = 18, className, ...props }: SvgProps) {
  return (
    <svg
      viewBox="0 0 18 18"
      width={size}
      height={size}
      fill="none"
      aria-hidden
      className={cn("shrink-0", className)}
      {...props}
    >
      <path
        d="M12.0001 4.49939L5.68907 10.9395C5.40769 11.2209 5.24961 11.6026 5.24961 12.0005C5.24961 12.3984 5.40769 12.7801 5.68907 13.0615C5.97046 13.3429 6.3521 13.501 6.75004 13.501C7.14798 13.501 7.52962 13.3429 7.811 13.0615L14.122 6.62135C14.6847 6.05867 15.0008 5.29552 15.0008 4.49977C15.0008 3.70402 14.6847 2.94087 14.122 2.37819C13.5594 1.81551 12.7962 1.4994 12.0005 1.4994C11.2047 1.4994 10.4416 1.81551 9.87892 2.37819L3.59415 8.79206C3.17066 9.20871 2.83386 9.70509 2.60317 10.2526C2.37247 10.8 2.25246 11.3878 2.25004 11.9818C2.24762 12.5759 2.36285 13.1646 2.58907 13.7139C2.8153 14.2633 3.14805 14.7624 3.56813 15.1825C3.98821 15.6025 4.4873 15.9353 5.03662 16.1615C5.58595 16.3878 6.17462 16.503 6.7687 16.5006C7.36278 16.4981 7.95049 16.3781 8.49796 16.1474C9.04542 15.9167 9.54178 15.5799 9.95843 15.1564L16.2432 8.74256"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Figma "ri:english-input" (header language switch, node 86:3761). */
export function EnglishInputIcon({ size = 24, className, ...props }: SvgProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden
      className={cn("shrink-0", className)}
      {...props}
    >
      <path
        d="M14 10H16V10.757C16.6777 10.3042 17.4656 10.044 18.2796 10.0041C19.0936 9.96414 19.9032 10.146 20.6219 10.5303C21.3406 10.9147 21.9415 11.4869 22.3603 12.1861C22.7791 12.8852 23.0002 13.685 23 14.5V20H21V14.5C21 13.07 19.826 12 18.5 12C17.174 12 16 13.07 16 14.5V20H14V10ZM12 4V6H4V11H12V13H4V18H12V20H2V4H12Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Figma "boxicons:user" (witness card, node 28:1994). */
export function WitnessIcon({ size = 24, className, ...props }: SvgProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden
      className={cn("shrink-0", className)}
      {...props}
    >
      <path
        d="M12 12C14.76 12 17 9.76 17 7C17 4.24 14.76 2 12 2C9.24 2 7 4.24 7 7C7 9.76 9.24 12 12 12ZM12 4C13.65 4 15 5.35 15 7C15 8.65 13.65 10 12 10C10.35 10 9 8.65 9 7C9 5.35 10.35 4 12 4ZM4 22H20C20.55 22 21 21.55 21 21V20C21 16.14 17.86 13 14 13H10C6.14 13 3 16.14 3 20V21C3 21.55 3.45 22 4 22ZM10 15H14C16.76 15 19 17.24 19 20H5C5 17.24 7.24 15 10 15Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Figma "Camera" (journalist card, node 28:1955). */
export function JournalistIcon({ size = 22, className, ...props }: SvgProps) {
  return (
    <svg
      viewBox="0 0 22 22"
      width={size}
      height={size}
      fill="none"
      aria-hidden
      className={cn("shrink-0", className)}
      {...props}
    >
      <path
        d="M8.25 5.04167L9.35 3.66667H12.65L13.75 5.04167H16.0417C16.6495 5.04167 17.2323 5.28311 17.6621 5.71288C18.0919 6.14265 18.3333 6.72555 18.3333 7.33333V15.125C18.3333 15.7328 18.0919 16.3157 17.6621 16.7455C17.2323 17.1752 16.6495 17.4167 16.0417 17.4167H5.95833C5.35055 17.4167 4.76765 17.1752 4.33788 16.7455C3.90811 16.3157 3.66667 15.7328 3.66667 15.125V7.33333C3.66667 6.72555 3.90811 6.14265 4.33788 5.71288C4.76765 5.28311 5.35055 5.04167 5.95833 5.04167H8.25Z"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path
        d="M11 14.3917C12.62 14.3917 13.9333 13.0784 13.9333 11.4583C13.9333 9.8383 12.62 8.525 11 8.525C9.37996 8.525 8.06667 9.8383 8.06667 11.4583C8.06667 13.0784 9.37996 14.3917 11 14.3917Z"
        stroke="currentColor"
        strokeWidth="1.65"
      />
    </svg>
  );
}
