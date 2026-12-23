"use client";

import React, { useState, useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Italic,
  Strikethrough,
  Code,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Minus,
  Undo2,
  Redo2,
  Sparkles,
  Command,
  FileCode,
} from "lucide-react";

interface TiptapNotionEditorProps {
  content?: string;
  onChange?: (html: string) => void;
  placeholder?: string;
}

export default function TiptapNotionEditor({
  content = "",
  onChange,
  placeholder = "Type '/' for Notion-style commands, or start typing your protocol...",
}: TiptapNotionEditorProps) {
  const [slashMenuOpen, setSlashMenuOpen] = useState(false);
  const [wordCount, setWordCount] = useState(0);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "prose prose-invert max-w-none focus:outline-none min-h-[320px] px-4 py-3 text-sm sm:text-base leading-relaxed text-[var(--text-primary)] dark:text-[var(--text-primary)]",
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      const text = editor.getText();
      const words = text.trim() ? text.trim().split(/\s+/).length : 0;
      setWordCount(words);
      if (onChange) {
        onChange(html);
      }
    },
  });

  // Keep editor content in sync when loaded from props
  useEffect(() => {
    if (editor && content && editor.getHTML() !== content && !editor.isFocused) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  if (!editor) {
    return (
      <div className="w-full min-h-[340px] rounded-[2px] border border-[var(--border-hairline)] bg-[#F4F6F5] dark:bg-[var(--bg-surface)] animate-pulse flex items-center justify-center text-xs text-[var(--text-secondary)]">
        Loading Notion-style editor...
      </div>
    );
  }

  const slashCommands = [
    {
      title: "Text",
      desc: "Plain body paragraph",
      icon: <Command className="w-4 h-4 text-[var(--text-secondary)]" />,
      action: () => editor.chain().focus().setParagraph().run(),
    },
    {
      title: "Heading 1",
      desc: "Big protocol section header",
      icon: <Heading1 className="w-4 h-4 text-[var(--accent-brand)]" />,
      action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
    },
    {
      title: "Heading 2",
      desc: "Medium subsection header",
      icon: <Heading2 className="w-4 h-4 text-[var(--accent-brand)]" />,
      action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      title: "Heading 3",
      desc: "Small block header",
      icon: <Heading3 className="w-4 h-4 text-[var(--accent-brand)]" />,
      action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
    },
    {
      title: "Bullet List",
      desc: "Unordered checklist or steps",
      icon: <List className="w-4 h-4 text-[#60a5fa]" />,
      action: () => editor.chain().focus().toggleBulletList().run(),
    },
    {
      title: "Numbered List",
      desc: "Sequential routine protocol",
      icon: <ListOrdered className="w-4 h-4 text-[#60a5fa]" />,
      action: () => editor.chain().focus().toggleOrderedList().run(),
    },
    {
      title: "Callout / Quote",
      desc: "Emphasized biometric law or quote",
      icon: <Quote className="w-4 h-4 text-[var(--accent-positive)]" />,
      action: () => editor.chain().focus().toggleBlockquote().run(),
    },
    {
      title: "Code Block",
      desc: "JSON telemetry or technical formula",
      icon: <FileCode className="w-4 h-4 text-[#f87171]" />,
      action: () => editor.chain().focus().toggleCodeBlock().run(),
    },
    {
      title: "Divider",
      desc: "Visual horizontal hairline separator",
      icon: <Minus className="w-4 h-4 text-[var(--text-secondary)]" />,
      action: () => editor.chain().focus().setHorizontalRule().run(),
    },
  ];

  return (
    <div className="rounded-none border border-[var(--border-hairline)] bg-white dark:bg-[var(--bg-canvas)] overflow-hidden shadow-xs">
      {/* Top Floating / Notion Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-1 p-2 sm:p-2.5 border-b border-[var(--border-hairline)] bg-[#F4F6F5] dark:bg-[var(--bg-surface)]">
        {/* Formatting Actions */}
        <div className="flex items-center gap-1 flex-wrap">
          {/* Notion Quick Slash Command Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setSlashMenuOpen(!slashMenuOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[var(--bg-subtle)] text-[var(--accent-brand)] border border-[var(--border-hairline)] hover:bg-[#253028] transition-colors"
              title="Notion Slash Commands"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Notion Commands</span>
            </button>

            {/* Notion Command Menu Dropdown */}
            {slashMenuOpen && (
              <div className="absolute left-0 top-full mt-2 w-64 rounded-[2px] bg-[var(--bg-canvas)] border border-[var(--border-hairline)] shadow-2xl p-1.5 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-[var(--text-secondary)]">
                  Basic Notion Blocks
                </div>
                <div className="space-y-0.5">
                  {slashCommands.map((cmd) => (
                    <button
                      key={cmd.title}
                      type="button"
                      onClick={() => {
                        cmd.action();
                        setSlashMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      <div className="p-1 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
                        {cmd.icon}
                      </div>
                      <div>
                        <div className="font-medium text-[var(--text-primary)]">{cmd.title}</div>
                        <div className="text-[10px] text-[var(--text-secondary)]">{cmd.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="h-4 w-px bg-[var(--bg-subtle)] mx-1" />

          {/* Heading 1 */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            className={`p-1.5 rounded-lg text-xs transition-colors ${
              editor.isActive("heading", { level: 1 })
                ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] font-bold"
                : "text-[#505445] dark:text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)]"
            }`}
            title="Heading 1"
          >
            <Heading1 className="w-4 h-4" />
          </button>

          {/* Heading 2 */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={`p-1.5 rounded-lg text-xs transition-colors ${
              editor.isActive("heading", { level: 2 })
                ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] font-bold"
                : "text-[#505445] dark:text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)]"
            }`}
            title="Heading 2"
          >
            <Heading2 className="w-4 h-4" />
          </button>

          {/* Heading 3 */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            className={`p-1.5 rounded-lg text-xs transition-colors ${
              editor.isActive("heading", { level: 3 })
                ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] font-bold"
                : "text-[#505445] dark:text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)]"
            }`}
            title="Heading 3"
          >
            <Heading3 className="w-4 h-4" />
          </button>

          <div className="h-4 w-px bg-[var(--bg-subtle)] mx-1" />

          {/* Bold */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={`p-1.5 rounded-lg text-xs transition-colors ${
              editor.isActive("bold")
                ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] font-bold"
                : "text-[#505445] dark:text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)]"
            }`}
            title="Bold (Ctrl+B)"
          >
            <Bold className="w-4 h-4" />
          </button>

          {/* Italic */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={`p-1.5 rounded-lg text-xs transition-colors ${
              editor.isActive("italic")
                ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] font-bold"
                : "text-[#505445] dark:text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)]"
            }`}
            title="Italic (Ctrl+I)"
          >
            <Italic className="w-4 h-4" />
          </button>

          {/* Strikethrough */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleStrike().run()}
            className={`p-1.5 rounded-lg text-xs transition-colors ${
              editor.isActive("strike")
                ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] font-bold"
                : "text-[#505445] dark:text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)]"
            }`}
            title="Strikethrough"
          >
            <Strikethrough className="w-4 h-4" />
          </button>

          {/* Code */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleCode().run()}
            className={`p-1.5 rounded-lg text-xs transition-colors ${
              editor.isActive("code")
                ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] font-bold"
                : "text-[#505445] dark:text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)]"
            }`}
            title="Inline Code"
          >
            <Code className="w-4 h-4" />
          </button>

          <div className="h-4 w-px bg-[var(--bg-subtle)] mx-1" />

          {/* Bullet List */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={`p-1.5 rounded-lg text-xs transition-colors ${
              editor.isActive("bulletList")
                ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] font-bold"
                : "text-[#505445] dark:text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)]"
            }`}
            title="Bullet List"
          >
            <List className="w-4 h-4" />
          </button>

          {/* Numbered List */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={`p-1.5 rounded-lg text-xs transition-colors ${
              editor.isActive("orderedList")
                ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] font-bold"
                : "text-[#505445] dark:text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)]"
            }`}
            title="Numbered List"
          >
            <ListOrdered className="w-4 h-4" />
          </button>

          {/* Blockquote / Callout */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={`p-1.5 rounded-lg text-xs transition-colors ${
              editor.isActive("blockquote")
                ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] font-bold"
                : "text-[#505445] dark:text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)]"
            }`}
            title="Blockquote / Callout"
          >
            <Quote className="w-4 h-4" />
          </button>

          {/* Divider */}
          <button
            type="button"
            onClick={() => editor.chain().focus().setHorizontalRule().run()}
            className="p-1.5 rounded-lg text-xs text-[#505445] dark:text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)] transition-colors"
            title="Horizontal Divider"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>

        {/* Right side undo/redo & stats */}
        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <span className="hidden sm:inline font-mono text-[11px] text-[var(--text-secondary)]">
            {wordCount} words · {Math.max(1, Math.ceil(wordCount / 200))} min read
          </span>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => editor.chain().focus().undo().run()}
              disabled={!editor.can().undo()}
              className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-30 disabled:hover:text-[var(--text-secondary)] transition-colors"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().redo().run()}
              disabled={!editor.can().redo()}
              className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-30 disabled:hover:text-[var(--text-secondary)] transition-colors"
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Editor Content Area */}
      <div className="min-h-[380px] p-2 sm:p-4 bg-white dark:bg-[var(--bg-canvas)] text-[var(--text-primary)] dark:text-[var(--text-primary)]">
        <EditorContent editor={editor} />
      </div>

      {/* Footer helper */}
      <div className="px-4 py-2 border-t border-[var(--border-hairline)] bg-[#F4F6F5] dark:bg-[var(--bg-surface)] flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
        <span>Tip: Use Notion Commands or standard Markdown shortcuts for fast styling</span>
        <span className="font-mono text-[var(--text-secondary)]">Tiptap Notion Engine v3.3</span>
      </div>
    </div>
  );
}
