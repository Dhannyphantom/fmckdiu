"use client";
import { useEditor, useEditorState, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { TableKit } from "@tiptap/extension-table";
import Image from "@tiptap/extension-image";
import { Markdown } from "tiptap-markdown";
import { Bold, Italic, Heading2, Heading3, List, ListOrdered, Quote, Link2, Undo2, Redo2 } from "lucide-react";

/** Visual editor: text looks formatted while typing and is still saved as Markdown. */
export function RichEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit.configure({ underline: false, link: { openOnClick: false } }), TableKit, Image, Markdown.configure({ html: false, breaks: true })],
    content: value,
    editorProps: { attributes: { class: "prose-diu rich", "aria-label": "Body", role: "textbox" } },
    onUpdate: ({ editor }) => onChange((editor.storage as unknown as { markdown: { getMarkdown: () => string } }).markdown.getMarkdown()),
  });
  const on = useEditorState({ editor, selector: ({ editor: e }) => (e ? [e.isActive("bold"), e.isActive("italic"), e.isActive("heading", { level: 2 }), e.isActive("heading", { level: 3 }), e.isActive("bulletList"), e.isActive("orderedList"), e.isActive("blockquote"), e.isActive("link")] : []) });
  if (!editor) return <div className="min-h-[60vh]" />;
  const c = () => editor.chain().focus();
  const link = () => {
    if (editor.isActive("link")) return void c().unsetLink().run();
    const href = window.prompt("Link address (https://…)");
    if (!href?.startsWith("https://")) return;
    if (editor.state.selection.empty) c().insertContent({ type: "text", text: href, marks: [{ type: "link", attrs: { href } }] }).run();
    else c().setLink({ href }).run();
  };
  const tools = [
    ["Bold", Bold, () => c().toggleBold().run()], ["Italic", Italic, () => c().toggleItalic().run()],
    ["Heading", Heading2, () => c().toggleHeading({ level: 2 }).run()], ["Subheading", Heading3, () => c().toggleHeading({ level: 3 }).run()],
    ["Bullet list", List, () => c().toggleBulletList().run()], ["Numbered list", ListOrdered, () => c().toggleOrderedList().run()],
    ["Quote", Quote, () => c().toggleBlockquote().run()], ["Link", Link2, link],
    ["Undo", Undo2, () => c().undo().run()], ["Redo", Redo2, () => c().redo().run()],
  ] as const;
  return (
    <div className="rounded-2xl border-2">
      <div role="toolbar" aria-label="Formatting" className="sticky top-16 z-10 flex flex-wrap gap-1 rounded-t-2xl border-b bg-surface p-2">
        {tools.map(([name, I, run], i) => <button key={name} type="button" title={name} aria-label={name} aria-pressed={on?.[i] ?? undefined} onMouseDown={(e) => e.preventDefault()} onClick={run} className={`grid h-10 w-10 place-items-center rounded-xl ${on?.[i] ? "bg-primary text-white" : "hover:bg-primary-tint"}`}><I size={18} /></button>)}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
