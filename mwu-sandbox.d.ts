// MUD With Us QuickJS Sandbox Ambient Types (for VS Code / IDE IntelliSense)

/** Matched plain-text line (ANSI stripped) inside Trigger scripts. */
declare const line: string;

/** RegExp capture groups inside Trigger & Alias scripts (matches[1] = first group). */
declare const matches: string[];

/** Incoming GMCP event payload inside GMCP Hook scripts. */
declare const gmcp: { pkg: string; data: Record<string, unknown> } | null;

/** Incoming cross-package custom event payload inside Event Hook scripts. */
declare const event: { name: string; data: unknown; sourcePkgId: string; sourcePkgName: string } | null;

/** Emit a custom event to all matching enabled Event Hooks across installed packages. */
declare function emitEvent(name: string, data?: unknown): void;

/** Send a command string to the active MUD session (max 25 per script run). */
declare function send(cmd: string): void;

/** Print a local-only colored line in the terminal (default #a78bfa). */
declare function echo(text: string, color?: string): void;

/** Route a structured message into the Chat & Channels sidebar. */
declare function chat(channel: string, text: string, talker?: string): void;

/** Play a Web Audio alert preset. */
declare function playSound(preset?: 'chime' | 'bell' | 'alert' | 'sword' | 'coin' | 'ping'): void;

/** Speak text aloud via browser Text-to-Speech (when enabled in Client Settings). */
declare function speak(text: string): void;

/** Read a persistent package/session variable (returns '' if unset). */
declare function getVar(name: string): string;

/** Read the latest cached GMCP state for a package (case-insensitive, e.g. 'Char.Base'), or all state if omitted. */
declare function getGmcp(pkg?: string): unknown;

/** Send an outbound GMCP message to the MUD server. */
declare function sendGmcp(pkg: string, data?: unknown): void;

/** Save a persistent package/session variable (prefix with _ to hide from HUD chips). */
declare function setVar(name: string, value: string): void;

/** Suppress the triggering line from terminal display. */
declare function gag(): void;

/** Highlight the triggering line with a hex accent color (e.g. '#10b981'). */
declare function highlight(hexColor: string): void;

type UiTone = 'neutral' | 'emerald' | 'amber' | 'rose' | 'sky' | 'violet';

type UiBlock =
	| { type: 'heading'; text: string }
	| { type: 'text'; text: string; tone?: UiTone; mono?: boolean }
	| { type: 'stat'; label: string; value: string; tone?: UiTone }
	| { type: 'gauge'; label: string; value: number; max: number; unit?: string; tone?: UiTone }
	| { type: 'buttons'; items: Array<{ label: string; send: string; tone?: UiTone; icon?: string }> }
	| { type: 'list'; title?: string; items: Array<{ label: string; detail?: string; badge?: string; tone?: UiTone; send?: string }>; emptyText?: string }
	| { type: 'console'; id: string; title?: string; maxLines?: number }
	| { type: 'row'; columns?: number; gap?: 'sm' | 'md'; items: UiBlock[] };

/** Declarative mobile-first custom panels and mini-consoles. */
declare const ui: {
	/** Create or update a custom panel (docks to top/left/right/bottom/drawer, or into a player's custom workspace pane; set scope: 'global' to span all sessions). */
	panel(id: string, config: { title: string; icon?: string; dock?: 'top' | 'right' | 'left' | 'bottom' | 'drawer'; scope?: 'session' | 'global'; blocks: UiBlock[] }): void;
	/** Append a colorized line to a mini-console inside a custom panel. */
	append(panelId: string, consoleIdOrText: string, textOrColor?: string, color?: string): void;
	/** Close and dismiss a custom panel. */
	close(id: string): void;
};
