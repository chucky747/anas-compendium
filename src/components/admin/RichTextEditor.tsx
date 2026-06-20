"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExtension from "@tiptap/extension-link";
import {
  Bold,
  Italic,
  Heading2,
  List,
  ListOrdered,
  Link,
  Undo2,
  Redo2,
} from "lucide-react";
import { useEffect } from "react";

interface RichTextEditorProps {
  name: string;
  label: string;
  defaultValue?: string;
  error?: string;
  placeholder?: string;
  /** Optional callback when HTML content changes. */
  onChange?: (html: string) => void;
}

/**
 * TipTap rich text editor wrapper for admin forms.
 * Toolbar: bold, italic, heading, bullet list, ordered list, link, undo, redo.
 * Outputs HTML via a hidden form field.
 */
export function RichTextEditor({
  name,
  label,
  defaultValue = "",
  error,
  placeholder = "Start writing...",
  onChange,
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
      }),
    ],
    content: defaultValue,
    editorProps: {
      attributes: {
        class:
          "prose prose-sm max-w-none focus:outline-none min-h-[200px] px-4 py-3 text-sm",
        style: "color: #111827;",
        "data-placeholder": placeholder,
      },
    },
  });

  // Keep the hidden input in sync with editor content
  useEffect(() => {
    if (!editor) return;

    const handleUpdate = () => {
      const html = editor.getHTML();
      const hidden = document.getElementById(
        `rte-${name}`,
      ) as HTMLInputElement | null;
      if (hidden) hidden.value = html;
      onChange?.(html);
    };

    editor.on("update", handleUpdate);
    return () => {
      editor.off("update", handleUpdate);
    };
  }, [editor, name]);

  if (!editor) {
    return (
      <div className="border border-[var(--admin-border)] rounded-md p-4 text-sm text-gray-500">
        Loading editor...
      </div>
    );
  }

  const ToolbarButton = ({
    onClick,
    active,
    children,
    label,
  }: {
    onClick: () => void;
    active: boolean;
    children: React.ReactNode;
    label: string;
  }) => (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`p-1.5 rounded text-sm transition-colors
        ${active ? "bg-[var(--admin-accent)]/15 text-blue-600" : "text-gray-500 hover:bg-[var(--admin-bg-alt)]"}`}
    >
      {children}
    </button>
  );

  const setLink = () => {
    const url = window.prompt("Enter URL");
    if (url) {
      editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-900 mb-1">
        {label}
      </label>

      <div
        className={`rounded-md border overflow-hidden ${
          error
            ? "border-red-300 ring-2 ring-red-200"
            : "border-[var(--admin-border)] focus-within:border-[var(--admin-accent)] focus-within:ring-2 focus-within:ring-[var(--admin-accent)]/20"
        }`}
      >
        {/* Toolbar */}
        <div className="flex items-center gap-0.5 px-2 py-1.5 border-b border-[var(--admin-border)] bg-[var(--admin-bg-alt)] flex-wrap">
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBold().run()}
            active={editor.isActive("bold")}
            label="Bold"
          >
            <Bold className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleItalic().run()}
            active={editor.isActive("italic")}
            label="Italic"
          >
            <Italic className="h-4 w-4" />
          </ToolbarButton>
          <div className="w-px h-5 bg-[var(--admin-border)] mx-1" />
          <ToolbarButton
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 2 }).run()
            }
            active={editor.isActive("heading", { level: 2 })}
            label="Heading"
          >
            <Heading2 className="h-4 w-4" />
          </ToolbarButton>
          <div className="w-px h-5 bg-[var(--admin-border)] mx-1" />
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            active={editor.isActive("bulletList")}
            label="Bullet list"
          >
            <List className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            active={editor.isActive("orderedList")}
            label="Ordered list"
          >
            <ListOrdered className="h-4 w-4" />
          </ToolbarButton>
          <div className="w-px h-5 bg-[var(--admin-border)] mx-1" />
          <ToolbarButton
            onClick={setLink}
            active={editor.isActive("link")}
            label="Add link"
          >
            <Link className="h-4 w-4" />
          </ToolbarButton>
          <div className="w-px h-5 bg-[var(--admin-border)] mx-1" />
          <ToolbarButton
            onClick={() => editor.chain().focus().undo().run()}
            active={false}
            label="Undo"
          >
            <Undo2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().redo().run()}
            active={false}
            label="Redo"
          >
            <Redo2 className="h-4 w-4" />
          </ToolbarButton>
        </div>

        {/* Editor content */}
        <EditorContent editor={editor} />
      </div>

      {/* Hidden input to submit HTML with the form */}
      <input
        id={`rte-${name}`}
        type="hidden"
        name={name}
        defaultValue={defaultValue}
      />

      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
