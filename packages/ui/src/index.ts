/**
 * @learnverse/ui — Learnverse Design System
 * Reusable UI primitives following Apple HIG + Material Design 3
 */

export const UI_PACKAGE_VERSION = '0.1.0';

// Tokens
export * from './tokens/index.js';

// Utilities
export { cn } from './lib/cn.js';
export { buttonVariants, badgeVariants, type ButtonVariants, type BadgeVariants } from './lib/variants.js';

// Typography
export { Display, Heading, Text, CodeText, Prose } from './components/typography.js';

// Color & Spacing
export { ColorSwatch, ColorPalette } from './components/colors.js';
export { Spacer, Stack, Container } from './components/spacing.js';
export { Section, type SectionProps } from './components/section.js';

// Core components
export { Button, type ButtonProps } from './components/button.js';
export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  type CardProps,
} from './components/card.js';
export { Input, Textarea, type InputProps, type TextareaProps } from './components/input.js';

// Overlays & feedback
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuRadioGroup,
} from './components/dropdown.js';
export {
  Modal,
  ModalTrigger,
  ModalClose,
  ModalPortal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalDescription,
  ModalFooter,
} from './components/modal.js';
export { ToastProvider, type ToastProviderProps } from './components/toast.js';
export { toast } from './lib/toast.js';

// Data display
export { Avatar, AvatarImage, AvatarFallback } from './components/avatar.js';
export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
} from './components/table.js';
export { Badge, type BadgeProps } from './components/badge.js';
export { Tag, type TagProps, type TagTone } from './components/tag.js';
export { GlassPanel, type GlassPanelProps } from './components/glass-panel.js';
export { ProgressBar, type ProgressBarProps } from './components/progress.js';
export { Skeleton, SkeletonCard, SkeletonAvatarText, type SkeletonProps } from './components/skeleton.js';

// Navigation
export { Navbar, NavbarLink, NavbarBrand, type NavbarProps } from './components/navbar.js';
export {
  Sidebar,
  SidebarSection,
  SidebarItem,
  type SidebarProps,
} from './components/sidebar.js';
export { Breadcrumb, type BreadcrumbProps, type BreadcrumbItem } from './components/breadcrumb.js';
export { Tabs, TabsList, TabsTrigger, TabsContent } from './components/tabs.js';
export { Pagination, type PaginationProps } from './components/pagination.js';

// Interactive
export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from './components/accordion.js';
export {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
  SimpleTooltip,
  type SimpleTooltipProps,
} from './components/tooltip.js';

// States
export { EmptyState, type EmptyStateProps } from './components/empty-state.js';
export { ErrorState, type ErrorStateProps } from './components/error-state.js';

// Content
export { CodeBlock, type CodeBlockProps } from './components/code-block.js';
export { Markdown, type MarkdownProps } from './components/markdown.js';

// Theme engine
export {
  ThemeSwitcher,
  ThemePicker,
  type ThemeSwitcherProps,
  type ThemePickerProps,
} from './components/theme-switcher.js';
export {
  applyTheme,
  resolveAppearance,
  isTheme,
  getThemeDefinition,
  THEME_DEFINITIONS,
  THEME_IDS,
  type Theme,
  type ThemeAppearance,
  type ThemeDefinition,
  type ApplyThemeOptions,
} from './lib/apply-theme.js';

// Composite components (hero, cards, chat, playground, stats…)
export * from './composites/index.js';

// Visual asset system (icons, illustrations, animations, badges, LazyImage)
export * from './assets/index.js';
