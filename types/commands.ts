import type { ComponentType } from 'react';
import type { Locale } from '@/lib/i18n/locales';

export type CommandSource = 'palette' | 'terminal' | 'byte';
export type CommandVisibility = 'recruiter-active' | 'recruiter-inactive' | 'secondary-editor-open';

export type CommandCategory =
  | 'resume'
  | 'contact'
  | 'portfolio'
  | 'workspace'
  | 'theme'
  | 'navigation'
  | 'projects'
  | 'evidence'
  | 'source-control'
  | 'skills'
  | 'education'
  | 'research'
  | 'publications'
  | 'settings'
  | 'terminal'
  | 'accessibility'
  | 'byte'
  | 'help'
  | 'language';

export type CommandResult = string | string[];

export interface TerminalExecutionContext {
  source: CommandSource;
  history: string[];
  locale: Locale;
  path: string;
  t: (key: string, values?: Record<string, string | number>, fallback?: string) => string;
  recruiterModeActive?: boolean;
  recruiterStepIndex?: number;
  startRecruiterMode?: () => void;
  setRecruiterStepIndex?: (index: number) => void;
  exitRecruiterMode?: () => void;
}

export interface TerminalCommandSpec {
  syntax: string;
  aliases?: string[];
  execute: (args: string[], context: TerminalExecutionContext) => CommandResult | Promise<CommandResult>;
  suggestions?: (argumentIndex: number, args: string[], context: TerminalExecutionContext) => string[];
}

export interface Command {
  id: string;
  title: string;
  titleKey?: string;
  titleValues?: Record<string, string | number>;
  description?: string;
  descriptionKey?: string;
  icon?: ComponentType<{ size?: number }>;
  category: CommandCategory;
  keywords?: string[];
  aliases?: string[];
  localizedKeywords?: Partial<Record<Locale, string[]>>;
  shortcut?: string;
  visibility?: CommandVisibility;
  action: () => void | Promise<void>;
  terminal?: TerminalCommandSpec;
}

export interface CommandGroup {
  category: CommandCategory;
  commands: Command[];
}

export interface Notification {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
  duration?: number;
}
