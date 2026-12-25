import {
  ArrowRight,
  ArrowUpRight,
  CalendarBlank,
  CaretDown,
  ChatCircleText,
  Check,
  CheckCircle,
  Clock,
  Code,
  DeviceMobile,
  EnvelopeSimple,
  FileText,
  ForkKnife,
  Globe,
  Handshake,
  List,
  LockKey,
  MapPin,
  PenNib,
  Phone,
  Quotes,
  Receipt,
  ShoppingCartSimple,
  SquaresFour,
  Stack,
  TrendUp,
  UsersThree,
  Warning,
  X,
} from "@phosphor-icons/react/ssr";

const icons = {
  receipt: Receipt,
  code: Code,
  phone: DeviceMobile,
  restaurant: ForkKnife,
  pen: PenNib,
  globe: Globe,
  cart: ShoppingCartSimple,
  squares: SquaresFour,
  "arrow-right": ArrowRight,
  "arrow-up-right": ArrowUpRight,
  "caret-down": CaretDown,
  calendar: CalendarBlank,
  chat: ChatCircleText,
  check: Check,
  "check-circle": CheckCircle,
  clock: Clock,
  mail: EnvelopeSimple,
  file: FileText,
  handshake: Handshake,
  list: List,
  lock: LockKey,
  pin: MapPin,
  "phone-call": Phone,
  quote: Quotes,
  stack: Stack,
  "trend-up": TrendUp,
  users: UsersThree,
  warning: Warning,
  close: X,
} as const;

export type IconName = keyof typeof icons | "menu";

type IconProps = {
  name: IconName;
  size?: number;
  className?: string;
  weight?: "thin" | "light" | "regular" | "bold" | "fill" | "duotone";
};

export function Icon({ name, size = 24, className, weight = "regular" }: IconProps) {
  if (name === "menu") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <path
          d="M4 7h16M4 12h16M4 17h16"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  const Component = icons[name];

  return <Component size={size} weight={weight} aria-hidden="true" className={className} />;
}
