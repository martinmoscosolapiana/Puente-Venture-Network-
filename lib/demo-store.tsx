"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { DEMO_FOUNDER_STARTUP_ID, DEMO_INVESTOR_ID } from "./demo-ids";
import { initialConversations, type Conversation } from "./sample-data";

/*
 * Everything the demo can change, kept in memory only: role, who you are, inbox, pipeline,
 * profile edits. Nothing is saved. Reset demo restores the initial state.
 */

export type Role = "investor" | "startup";
export type PipelineColumn = "watching" | "talking" | "passed";

export interface ProfileEdits {
  pitch?: { en: string; es: string };
  highlight?: { en: string; es: string };
  raising?: boolean;
  roundSizeUSD?: number | null;
}

interface DemoState {
  role: Role;
  /** Which investor the demo user is (the a16z demo profile in the tour). */
  investorId: string;
  startupId: string;
  conversations: Conversation[];
  pipeline: Record<string, PipelineColumn>;
  edits: ProfileEdits;
  /** Feed items already seen in the bell. */
  seenFeed: string[];
}

const initialState = (): DemoState => ({
  role: "investor",
  investorId: DEMO_INVESTOR_ID,
  startupId: DEMO_FOUNDER_STARTUP_ID,
  conversations: structuredClone(initialConversations),
  pipeline: { cargamula: "talking", "paramo-carbono": "talking", "torno-vigia": "watching", "vereda-pay": "passed" },
  edits: {},
  seenFeed: [],
});

interface DemoStore extends DemoState {
  setRole: (r: Role) => void;
  setInvestor: (id: string) => void;
  reset: () => void;
  /** Conversations for whoever the demo user is right now. */
  myConversations: Conversation[];
  unreadCount: number;
  markRead: (id: string) => void;
  setIntro: (id: string, status: "pending" | "accepted" | "declined") => void;
  send: (conversationId: string, text: string) => void;
  /** Starts (or continues) a conversation with another member, optionally as an intro request. */
  contact: (otherId: string, text: string, intro: boolean) => string;
  moveInPipeline: (startupId: string, col: PipelineColumn | null) => void;
  setEdits: (e: ProfileEdits) => void;
  markFeedSeen: (ids: string[]) => void;
}

const Ctx = createContext<DemoStore | null>(null);

export function DemoStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(initialState);

  const me = state.role;
  const isMine = useCallback(
    (c: Conversation) => (me === "investor" ? c.investorId === state.investorId : c.startupId === state.startupId),
    [me, state.investorId, state.startupId],
  );

  const setRole = useCallback((role: Role) => setState((s) => ({ ...s, role })), []);
  const setInvestor = useCallback((investorId: string) => setState((s) => ({ ...s, investorId })), []);
  const reset = useCallback(() => setState(initialState()), []);

  const patchConv = (id: string, f: (c: Conversation) => Conversation) =>
    setState((s) => ({ ...s, conversations: s.conversations.map((c) => (c.id === id ? f(c) : c)) }));

  const markRead = useCallback((id: string) => patchConv(id, (c) => ({ ...c, unreadFor: c.unreadFor.filter((r) => r !== me) })), [me]);
  const setIntro = useCallback((id: string, status: "pending" | "accepted" | "declined") => patchConv(id, (c) => ({ ...c, intro: c.intro ? { ...c.intro, status } : c.intro })), []);

  const send = useCallback(
    (id: string, text: string) => {
      const other = me === "investor" ? "startup" : "investor";
      patchConv(id, (c) => ({
        ...c,
        unreadFor: Array.from(new Set([...c.unreadFor.filter((r) => r !== me), other])),
        messages: [...c.messages, { from: me, at: new Date().toISOString().slice(0, 16), lang: "", text }],
      }));
    },
    [me],
  );

  const contact = useCallback(
    (otherId: string, text: string, intro: boolean) => {
      const startupId = me === "investor" ? otherId : state.startupId;
      const investorId = me === "investor" ? state.investorId : otherId;
      const existing = state.conversations.find((c) => c.startupId === startupId && c.investorId === investorId);
      const id = existing?.id ?? `c-${investorId}-${startupId}-${Date.now()}`;
      const msg = { from: me, at: new Date().toISOString().slice(0, 16), lang: "", text };
      setState((s) => {
        const conv = s.conversations.find((c) => c.id === id);
        const other = me === "investor" ? "startup" : "investor";
        const next: Conversation = conv
          ? { ...conv, messages: [...conv.messages, msg], intro: intro && !conv.intro ? { from: me, status: "pending" } : conv.intro }
          : { id, startupId, investorId, intro: intro ? { from: me, status: "pending" } : null, unreadFor: [other], messages: [msg] };
        return { ...s, conversations: conv ? s.conversations.map((c) => (c.id === id ? next : c)) : [next, ...s.conversations] };
      });
      return id;
    },
    [me, state.conversations, state.investorId, state.startupId],
  );

  const moveInPipeline = useCallback(
    (startupId: string, col: PipelineColumn | null) =>
      setState((s) => {
        const pipeline = { ...s.pipeline };
        if (col) pipeline[startupId] = col;
        else delete pipeline[startupId];
        return { ...s, pipeline };
      }),
    [],
  );

  const setEdits = useCallback((edits: ProfileEdits) => setState((s) => ({ ...s, edits: { ...s.edits, ...edits } })), []);
  const markFeedSeen = useCallback((ids: string[]) => setState((s) => ({ ...s, seenFeed: Array.from(new Set([...s.seenFeed, ...ids])) })), []);

  const value = useMemo<DemoStore>(() => {
    const myConversations = state.conversations
      .filter(isMine)
      .sort((a, b) => b.messages[b.messages.length - 1].at.localeCompare(a.messages[a.messages.length - 1].at));
    return {
      ...state,
      setRole,
      setInvestor,
      reset,
      myConversations,
      unreadCount: myConversations.filter((c) => c.unreadFor.includes(me)).length,
      markRead,
      setIntro,
      send,
      contact,
      moveInPipeline,
      setEdits,
      markFeedSeen,
    };
  }, [state, isMine, me, setRole, setInvestor, reset, markRead, setIntro, send, contact, moveInPipeline, setEdits, markFeedSeen]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDemoStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useDemoStore must be used inside DemoStoreProvider");
  return ctx;
}
