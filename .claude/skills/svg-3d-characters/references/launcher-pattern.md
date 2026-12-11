# Floating corner assistant (launcher)

A character that lives in a screen corner and opens a chat or panel. Template:
`assets/CharacterLauncher.template.tsx`.

## Behaviour spec

| Behaviour | Detail |
|-----------|--------|
| Position | `fixed`, top-left origin, absolute `x`/`y` motion values; 20 px margin; never above the header's bottom (top-safe ≈ 96 px) |
| Size | 72 px desktop, 60 px under 640 px |
| Entrance | After ~900 ms (never competes with LCP), spring in |
| Idle | Bob + ground shadow; gaze follows pointer; sleepy after 25 s idle |
| Hover/focus | Happy face; prefetch the chat chunk (`onPointerEnter`, `onFocus`) |
| Drag | `drag`, `dragMomentum={false}`, constraints = viewport minus margins; on end snap to nearest side with a spring, clamp y, persist `{side, yRatio}` in localStorage |
| Click vs drag | Set a `dragMoved` ref in `onDragStart`; the next `onClick` checks and clears it |
| Open | Glide back to the bottom corner of its side, then the panel rises from that corner (`transform-origin: bottom right/left`) |
| Mobile + open | Hide the character; the panel is a bottom sheet with its own avatar |
| Speech bubble | Greeting once per session (sessionStorage), one contextual nudge per session (35% scroll or 20 s), dismissible, anchored to the character's side |
| Resize | Recompute size and side x; clamp y |

## Opening a lazily loaded panel

```tsx
"use client";
const ChatPanel = dynamic(() => import("./ChatPanel").then((m) => m.ChatPanel), { ssr: false });

export function CharacterHost() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);      // keep panel mounted once loaded
  const [request, setRequest] = useState<{ view: View; id: number } | null>(null);
  const [side, setSide] = useState<Side>("right");
  const [chatMood, setChatMood] = useState<Mood | null>(null);

  const prefetch = () => void import("./ChatPanel");  // on hover / focus / idle
  const openWith = (view: View = "text") => {
    setMounted(true); setOpen(true); setRequest({ view, id: Date.now() });
  };

  useEffect(() => {                                    // keep old global triggers working
    const t = () => openWith("text"), v = () => openWith("voice");
    window.addEventListener("open-chat", t); window.addEventListener("open-chat-voice", v);
    return () => { window.removeEventListener("open-chat", t); window.removeEventListener("open-chat-voice", v); };
  }, []);

  return (<>
    <CharacterLauncher open={open} chatMood={chatMood} onActivate={openWith}
      onClose={() => setOpen(false)} onSideChange={setSide} onIntent={prefetch} />
    {mounted && <ChatPanel open={open} side={side} request={request}
      onOpenChange={setOpen} onMoodChange={setChatMood} />}
  </>);
}
```

- `next/dynamic` with `ssr: false` must be called at module top level inside a Client
  Component (Next.js 16 lazy-loading guide).
- Pass the open request as data (`{view, id}`), not as an event the lazy chunk might
  miss while loading.
- The panel reports its state up (`thinking`, `speaking`, `listening`) so the character's
  mood mirrors the conversation.

## Accessibility

- The character is a `<button>`: `aria-label` ("Chat with Otto, the AI assistant" /
  "Close chat"), `aria-expanded`, `aria-controls` = panel id, visible focus ring.
- Bubble: `role="status"`, dismiss button with `aria-label`, ≥32 px targets inside.
- Panel: `role="dialog"`, `aria-label`, Escape closes, focus moves to the input on open
  and back to the character on close.
- Drag is a mouse/touch nicety; keyboard users get a fixed corner, which is fine.
