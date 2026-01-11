import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import {
    Bold, Italic, Underline as UnderlineIcon,
    List, ListOrdered, Quote, Heading1, Heading2,
    Link as LinkIcon, Image as ImageIcon,
    Undo, Redo
} from 'lucide-react'

interface Props {
    content: string
    onChange: (content: string) => void
    placeholder?: string
}

export default function RichTextEditor({ content, onChange }: Props) {
    const editor = useEditor({
        extensions: [
            StarterKit,
            Underline,
            Link.configure({
                openOnClick: false,
            }),
            Image,
        ],
        content: content,
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML())
        },
        editorProps: {
            attributes: {
                class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-2xl focus:outline-none min-h-[300px] max-h-[600px] overflow-y-auto px-4 py-3 border border-t-0 border-gray-300 rounded-b-xl leading-relaxed',
            },
        },
    })

    if (!editor) {
        return null
    }

    const addImage = () => {
        const url = window.prompt('URL Gambar:')
        if (url) {
            editor.chain().focus().setImage({ src: url }).run()
        }
    }

    const setLink = () => {
        const previousUrl = editor.getAttributes('link').href
        const url = window.prompt('URL Link:', previousUrl)

        if (url === null) {
            return
        }

        if (url === '') {
            editor.chain().focus().extendMarkRange('link').unsetLink().run()
            return
        }

        editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
    }

    return (
        <div className="w-full">
            <div className="flex flex-wrap gap-1 p-2 bg-gray-50 border border-gray-300 rounded-t-xl">
                <button
                    onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleBold().run() }}
                    className={`p-2 rounded hover:bg-gray-200 transition ${editor.isActive('bold') ? 'bg-blue-100 text-blue-600' : 'text-gray-600'}`}
                    title="Bold"
                >
                    <Bold size={18} />
                </button>
                <button
                    onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleItalic().run() }}
                    className={`p-2 rounded hover:bg-gray-200 transition ${editor.isActive('italic') ? 'bg-blue-100 text-blue-600' : 'text-gray-600'}`}
                    title="Italic"
                >
                    <Italic size={18} />
                </button>
                <button
                    onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleUnderline().run() }}
                    className={`p-2 rounded hover:bg-gray-200 transition ${editor.isActive('underline') ? 'bg-blue-100 text-blue-600' : 'text-gray-600'}`}
                    title="Underline"
                >
                    <UnderlineIcon size={18} />
                </button>

                <div className="w-px h-6 bg-gray-300 mx-1 self-center" />

                <button
                    onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleHeading({ level: 1 }).run() }}
                    className={`p-2 rounded hover:bg-gray-200 transition ${editor.isActive('heading', { level: 1 }) ? 'bg-blue-100 text-blue-600' : 'text-gray-600'}`}
                    title="Heading 1"
                >
                    <Heading1 size={18} />
                </button>
                <button
                    onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleHeading({ level: 2 }).run() }}
                    className={`p-2 rounded hover:bg-gray-200 transition ${editor.isActive('heading', { level: 2 }) ? 'bg-blue-100 text-blue-600' : 'text-gray-600'}`}
                    title="Heading 2"
                >
                    <Heading2 size={18} />
                </button>

                <div className="w-px h-6 bg-gray-300 mx-1 self-center" />

                <button
                    onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleBulletList().run() }}
                    className={`p-2 rounded hover:bg-gray-200 transition ${editor.isActive('bulletList') ? 'bg-blue-100 text-blue-600' : 'text-gray-600'}`}
                    title="Bullet List"
                >
                    <List size={18} />
                </button>
                <button
                    onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleOrderedList().run() }}
                    className={`p-2 rounded hover:bg-gray-200 transition ${editor.isActive('orderedList') ? 'bg-blue-100 text-blue-600' : 'text-gray-600'}`}
                    title="Ordered List"
                >
                    <ListOrdered size={18} />
                </button>
                <button
                    onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleBlockquote().run() }}
                    className={`p-2 rounded hover:bg-gray-200 transition ${editor.isActive('blockquote') ? 'bg-blue-100 text-blue-600' : 'text-gray-600'}`}
                    title="Blockquote"
                >
                    <Quote size={18} />
                </button>

                <div className="w-px h-6 bg-gray-300 mx-1 self-center" />

                <button
                    onClick={(e) => { e.preventDefault(); setLink() }}
                    className={`p-2 rounded hover:bg-gray-200 transition ${editor.isActive('link') ? 'bg-blue-100 text-blue-600' : 'text-gray-600'}`}
                    title="Add Link"
                >
                    <LinkIcon size={18} />
                </button>
                <button
                    onClick={(e) => { e.preventDefault(); addImage() }}
                    className="p-2 rounded hover:bg-gray-200 transition text-gray-600"
                    title="Add Image"
                >
                    <ImageIcon size={18} />
                </button>

                <div className="w-px h-6 bg-gray-300 mx-1 self-center" />

                <button
                    onClick={(e) => { e.preventDefault(); editor.chain().focus().undo().run() }}
                    disabled={!editor?.can().undo()}
                    className="p-2 rounded hover:bg-gray-200 transition text-gray-600 disabled:opacity-30"
                    title="Undo"
                >
                    <Undo size={18} />
                </button>
                <button
                    onClick={(e) => { e.preventDefault(); editor.chain().focus().redo().run() }}
                    disabled={!editor?.can().redo()}
                    className="p-2 rounded hover:bg-gray-200 transition text-gray-600 disabled:opacity-30"
                    title="Redo"
                >
                    <Redo size={18} />
                </button>
            </div>
            <EditorContent editor={editor} />
        </div>
    )
}
