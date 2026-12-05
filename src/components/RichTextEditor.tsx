import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import { useState } from 'react';

interface Props {
  name: string;
  value: string;
  placeholder?: string;
}

const emptyDoc = { type: 'doc', content: [] };

function parseDocument(value: string) {
  try {
    const parsed = JSON.parse(value);
    return parsed?.type === 'doc' ? parsed : emptyDoc;
  } catch {
    return emptyDoc;
  }
}

export default function RichTextEditor({ name, value, placeholder = 'Write here…' }: Props) {
  const [json, setJson] = useState(value || JSON.stringify(emptyDoc));
  const [uploadStatus, setUploadStatus] = useState('');

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] } }),
      Link.configure({ openOnClick: false, autolink: true }),
      Image.configure({ inline: false, allowBase64: false }),
      Placeholder.configure({ placeholder }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell
    ],
    content: parseDocument(value),
    editorProps: {
      attributes: {
        'aria-label': 'Rich text editor',
        'aria-multiline': 'true'
      }
    },
    onUpdate: ({ editor: current }) => setJson(JSON.stringify(current.getJSON()))
  });

  if (!editor) {
    return (
      <div className="rich-editor">
        <input type="hidden" name={name} value={json} />
        <div className="editor-surface" />
      </div>
    );
  }

  const command = (run: () => void) => (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    run();
  };

  const addLink = () => {
    const previous = editor.getAttributes('link').href as string | undefined;
    const href = window.prompt('Link URL', previous || 'https://');
    if (href === null) return;
    if (!href.trim()) {
      editor.chain().focus().unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: href.trim() }).run();
  };

  const upload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadStatus('Uploading…');
    const body = new FormData();
    body.append('file', file);
    try {
      const response = await fetch('/api/media/upload?return=url', { method: 'POST', body });
      const payload = await response.json() as { url?: string; error?: string };
      if (!response.ok || !payload.url) throw new Error(payload.error || 'Upload failed');
      editor.chain().focus().setImage({ src: payload.url, alt: file.name }).run();
      setUploadStatus('Image added');
    } catch (error) {
      setUploadStatus(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      event.target.value = '';
    }
  };

  async function insertExisting() {
    const url = window.prompt('Image URL');
    if (url && editor) editor.chain().focus().setImage({ src: url }).run();
  }

  return (
    <div className="rich-editor">
      <input type="hidden" name={name} value={json} />
      <div className="editor-toolbar" role="toolbar" aria-label="Formatting">
        <button type="button" onClick={command(() => editor.chain().focus().toggleBold().run())} aria-pressed={editor.isActive('bold')} title="Bold">B</button>
        <button type="button" onClick={command(() => editor.chain().focus().toggleItalic().run())} aria-pressed={editor.isActive('italic')} title="Italic">I</button>
        <button type="button" onClick={command(() => editor.chain().focus().toggleStrike().run())} aria-pressed={editor.isActive('strike')} title="Strike">S</button>
        <button type="button" onClick={command(() => editor.chain().focus().toggleHeading({ level: 2 }).run())} aria-pressed={editor.isActive('heading', { level: 2 })} title="Heading 2">H2</button>
        <button type="button" onClick={command(() => editor.chain().focus().toggleHeading({ level: 3 }).run())} aria-pressed={editor.isActive('heading', { level: 3 })} title="Heading 3">H3</button>
        <button type="button" onClick={command(() => editor.chain().focus().toggleBulletList().run())} aria-pressed={editor.isActive('bulletList')} title="Bullet list">•</button>
        <button type="button" onClick={command(() => editor.chain().focus().toggleOrderedList().run())} aria-pressed={editor.isActive('orderedList')} title="Numbered list">1.</button>
        <button type="button" onClick={command(() => editor.chain().focus().toggleBlockquote().run())} aria-pressed={editor.isActive('blockquote')} title="Quote">“</button>
        <button type="button" onClick={command(() => editor.chain().focus().toggleCodeBlock().run())} aria-pressed={editor.isActive('codeBlock')} title="Code block">{'</>'}</button>
        <button type="button" onClick={command(addLink)} aria-pressed={editor.isActive('link')} title="Link">Link</button>
        <button type="button" onClick={command(() => editor.chain().focus().setHorizontalRule().run())} title="Divider">—</button>
        <button type="button" onClick={command(() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run())} title="Table">Table</button>
        <button type="button" onClick={command(() => void insertExisting())} title="Image from URL">Image URL</button>
        <button type="button" onClick={command(() => editor.chain().focus().undo().run())} title="Undo">↶</button>
        <button type="button" onClick={command(() => editor.chain().focus().redo().run())} title="Redo">↷</button>
      </div>
      <div className="editor-surface"><EditorContent editor={editor} /></div>
      <div className="editor-upload">
        <label>Upload image <input type="file" accept="image/*" onChange={upload} /></label>
        <span className="editor-status" role="status">{uploadStatus}</span>
      </div>
    </div>
  );
}
