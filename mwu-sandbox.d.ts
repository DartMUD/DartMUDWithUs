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
declare function send(cmd: string, opts?: { immediate?: boolean }): void;

/** Send a command string immediately, bypassing any active command queue block. */
declare function sendNow(cmd: string): void;

/** Per-session outbound command queue for interrupt-safe blocking. */
declare const queue: {
	block(reason?: string, opts?: { bypass?: string[] }): void;
	unblock(flush?: boolean): void;
	clear(): void;
	enqueue(cmd: string): void;
	isBlocked(): boolean;
	reason(): string;
	size(): number;
	list(): string[];
};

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

type UiPanelDock = 'top' | 'right' | 'left' | 'bottom' | 'drawer' | 'float';
type UiFloatPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center';
type UiOverlayPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center' | 'center';
type UiPanelScope = 'session' | 'global';
type UiTone = 'neutral' | 'emerald' | 'amber' | 'rose' | 'sky' | 'violet';
type PaperdollArchetype =
	| 'humanoid'
	| 'quadruped'
	| 'centaur'
	| 'dragon'
	| 'avian'
	| 'serpentine'
	| 'arachnid'
	| 'insect'
	| 'aquatic'
	| 'amorphous'
	| 'construct'
	| 'tailed_humanoid'
	| 'winged_humanoid'
	| 'pachyderm'
	| 'elephant'
	| 'braman'
	| 'taur'
	| 'draconic'
	| 'other';

type PaperdollCustomShape = {
	part: string;
	label?: string;
	decorative?: boolean;
} & (
	| { d: string }
	| { cx: number; cy: number; r: number }
	| { cx: number; cy: number; rx: number; ry: number }
	| { x: number; y: number; width: number; height: number; rx?: number; ry?: number }
);

interface PaperdollCustomSvg {
	viewBox?: string;
	shapes: PaperdollCustomShape[];
}

interface UiButtonItem {
	label: string;
	send: string;
	tone?: UiTone;
	icon?: string;
}

interface UiListItem {
	label: string;
	detail?: string;
	badge?: string;
	tone?: UiTone;
	send?: string;
}

interface PaperdollPartState {
	severity: number; // 0 (healthy) to 100 (critical)
	label?: string;
	note?: string;
	bleeding?: boolean;
	crippled?: boolean;
	pulseAt?: number;
	fill?: string;
	stroke?: string;
	actions?: UiButtonItem[];
}

interface UiOverlayItem {
	position?: UiOverlayPosition;
	x?: string;
	y?: string;
	block: UiBlock;
}

type UiBlock =
	| { type: 'heading'; text: string }
	| { type: 'text'; text: string; tone?: UiTone; mono?: boolean }
	| { type: 'stat'; label: string; value: string; tone?: UiTone }
	| { type: 'gauge'; label: string; value: number; max: number; unit?: string; tone?: UiTone }
	| { type: 'buttons'; items: UiButtonItem[] }
	| { type: 'list'; title?: string; items: UiListItem[]; emptyText?: string }
	| { type: 'console'; id: string; title?: string; maxLines?: number }
	| {
		type: 'paperdoll';
		id: string;
		title?: string;
		archetype: PaperdollArchetype;
		layers?: string[];
		customSvg?: PaperdollCustomSvg;
		parts: Record<string, PaperdollPartState>;
		aliases?: Record<string, string | string[]>;
		defaultActions?: UiButtonItem[];
	}
	| { type: 'row'; columns?: number; gap?: 'sm' | 'md'; items: UiBlock[]; overlays?: UiOverlayItem[] }
	| { type: 'stack'; title?: string; bordered?: boolean; gap?: 'sm' | 'md'; items: UiBlock[]; overlays?: UiOverlayItem[] };

/** Declarative mobile-first custom panels, mini-consoles, stacks, floating overlays, and paperdolls. */
declare const ui: {
	/** Create or update a custom panel (docks to top/right/left/bottom/float/drawer, or pinned inside a workspace layout pane). */
	panel(
		id: string,
		config: {
			title: string;
			icon?: string;
			dock?: UiPanelDock;
			scope?: UiPanelScope;
			floatPosition?: UiFloatPosition;
			floatWidth?: 'full' | number;
			autoFadeMs?: number;
			idleOpacity?: number;
			blocks: UiBlock[];
			overlays?: UiOverlayItem[];
		},
	): void;
	/** Append a colorized line to a mini-console inside a custom panel. */
	append(panelId: string, consoleIdOrText: string, textOrColor?: string, color?: string): void;
	/** Update a single body part's severity/bleeding/crippled state on a paperdoll block. */
	setPartState(panelId: string, part: string, state: PaperdollPartState, opts?: string | { paperdollId?: string; archetype?: PaperdollArchetype }): void;
	/** Close and dismiss a custom panel. */
	close(id: string): void;
};
