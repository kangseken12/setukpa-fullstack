import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { Paper, Assignment, Comment } from '../../types';
import toast from 'react-hot-toast';
import { 
  SaveIcon, ClockIcon, DownloadIcon, LockIcon, 
  BoldIcon, ItalicIcon, UnderlineIcon, 
  AlignLeftIcon, AlignCenterIcon, AlignRightIcon,
  TableIcon, ImageIcon, UndoIcon, RedoIcon, WarningIcon, SendIcon
} from '../../components/icons';

const Editor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [paper, setPaper] = useState<Paper | null>(null);
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [content, setContent] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // Timer
  const [timeLeft, setTimeLeft] = useState(3 * 60 * 60);
  
  // Anti-cheat
  const [violationCount, setViolationCount] = useState(0);
  const [showViolationModal, setShowViolationModal] = useState(false);
  
  // Comments
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  
  // Toolbar state
  const [activeFormats, setActiveFormats] = useState<Record<string, boolean>>({});

  // Fetch paper data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get(`/papers/assignment/${id}`);
        const { paper } = response.data;
        setPaper(paper);
        setAssignment(paper.assignment);
        setContent(paper.content || generateInitialContent(paper.assignment));
        setComments(paper.comments || []);
        setViolationCount(paper.violationCount || 0);
        setTimeLeft(paper.assignment.timerDuration - (paper.timeSpent || 0));
      } catch (error) {
        console.error('Error:', error);
        toast.error('Gagal memuat data');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [id]);

  // Generate initial content from template
  const generateInitialContent = (assignment: Assignment) => {
    if (!assignment?.template?.pages) return '<p>Mulai menulis di sini...</p>';
    
    const contentPage = assignment.template.pages.find(p => p.type === 'CONTENT');
    if (!contentPage?.structure) return '<p>Mulai menulis di sini...</p>';

    let html = '';
    contentPage.structure.forEach(chapter => {
      const schedule = assignment.chapterSchedules?.find(s => s.chapterId === chapter.id);
      const isOpen = schedule?.isOpen ?? true;

      if (!isOpen) {
        html += `<div class="locked-chapter">
          <div class="text-center p-8 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300">
            <p class="text-gray-500 font-semibold">${chapter.title}</p>
            <p class="text-sm text-gray-400 mt-2">🔒 BAB ini terkunci</p>
            ${schedule?.openDate ? `<p class="text-xs text-blue-500 mt-1">Dibuka: ${new Date(schedule.openDate).toLocaleString('id-ID')}</p>` : ''}
          </div>
        </div>`;
      } else {
        html += `<h1 style="text-align:center;font-weight:bold;margin:2cm 0 1cm;">${chapter.title}</h1>`;
        if (chapter.subsections?.length) {
          chapter.subsections.forEach(sub => {
            html += `<h2 style="font-weight:bold;margin:0.5cm 0;">${sub.title}</h2>`;
            html += `<p style="text-indent:1.27cm;text-align:justify;color:#666;font-style:italic;">[Tulis ${sub.title} di sini - minimal ${sub.minWords} kata]</p>`;
          });
        } else {
          html += `<p style="text-indent:1.27cm;text-align:justify;color:#666;font-style:italic;">[Tulis isi ${chapter.title} di sini - minimal ${chapter.minWords} kata]</p>`;
        }
      }
      html += '<hr style="margin:1cm 0;border:none;border-bottom:1px dashed #ddd;">';
    });

    return html;
  };

  // Word count
  useEffect(() => {
    if (editorRef.current) {
      const text = editorRef.current.innerText || '';
      const words = text.trim().split(/\s+/).filter(w => w.length > 0 && !w.match(/^\[.*\]$/));
      setWordCount(words.length);
    }
  }, [content]);

  // Timer
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft]);

  // Anti-cheat: detect tab switch
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        const newCount = violationCount + 1;
        setViolationCount(newCount);
        setShowViolationModal(true);
        logViolation('tab_switch');
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [violationCount]);

  // Block copy/paste
  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    toast.error('⚠️ Copy-paste tidak diizinkan!');
    const newCount = violationCount + 1;
    setViolationCount(newCount);
    logViolation('paste_attempt');
  };

  const handleCopy = (e: React.ClipboardEvent) => {
    e.preventDefault();
    toast.error('⚠️ Copy tidak diizinkan!');
  };

  const logViolation = async (type: string) => {
    if (paper) {
      try {
        await api.post(`/papers/${paper.id}/violation`, { type });
      } catch (error) {
        console.error('Error logging violation:', error);
      }
    }
  };

  // Toolbar functions
  const updateToolbarState = useCallback(() => {
    setActiveFormats({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      justifyLeft: document.queryCommandState('justifyLeft'),
      justifyCenter: document.queryCommandState('justifyCenter'),
      justifyRight: document.queryCommandState('justifyRight'),
    });
  }, []);

  useEffect(() => {
    document.addEventListener('selectionchange', updateToolbarState);
    return () => document.removeEventListener('selectionchange', updateToolbarState);
  }, [updateToolbarState]);

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    updateToolbarState();
  };

  const handleInput = () => {
    if (editorRef.current) {
      setContent(editorRef.current.innerHTML);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = `<img src="${event.target?.result}" style="max-width:100%;height:auto;display:block;margin:1em auto;" />`;
        execCommand('insertHTML', img);
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Save
  const handleSave = async () => {
    if (!paper) return;
    setIsSaving(true);
    try {
      await api.put(`/papers/${paper.id}/save`, {
        content,
        wordCount,
        timeSpent: assignment!.timerDuration - timeLeft
      });
      toast.success('✅ Progress disimpan');
    } catch (error) {
      toast.error('Gagal menyimpan');
    } finally {
      setIsSaving(false);
    }
  };

  // Submit
  const handleSubmit = async () => {
    if (!paper) return;
    if (!confirm('Yakin ingin menyerahkan makalah? Anda tidak bisa mengedit setelah diserahkan.')) return;
    
    try {
      await api.put(`/papers/${paper.id}/save`, { content, wordCount, timeSpent: assignment!.timerDuration - timeLeft });
      await api.post(`/papers/${paper.id}/submit`);
      toast.success('✅ Makalah diserahkan untuk review pembimbing');
      navigate('/assignments');
    } catch (error) {
      toast.error('Gagal menyerahkan');
    }
  };

  // Add comment
  const handleAddComment = async () => {
    if (!newComment.trim() || !paper) return;
    try {
      const response = await api.post('/comments', {
        paperId: paper.id,
        text: newComment
      });
      setComments([...comments, response.data.comment]);
      setNewComment('');
    } catch (error) {
      toast.error('Gagal menambah komentar');
    }
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-full">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>;
  }

  if (!assignment || !paper) {
    return <div className="text-center p-8">
      <p className="text-red-600">Tugas tidak ditemukan</p>
      <button onClick={() => navigate('/assignments')} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded">
        Kembali
      </button>
    </div>;
  }

  const totalWords = assignment.totalWords || 4100;
  const progress = Math.min((wordCount / totalWords) * 100, 100);

  return (
    <div className="flex flex-col h-full -m-6">
      {/* Violation Modal */}
      {showViolationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md">
            <div className="text-center">
              <WarningIcon className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-800">Peringatan!</h3>
              <p className="text-gray-600 mt-2">
                Anda terdeteksi meninggalkan halaman. Ini dicatat sebagai pelanggaran.
              </p>
              <p className="text-red-600 font-semibold mt-2">
                Total Pelanggaran: {violationCount}
              </p>
              <button
                onClick={() => setShowViolationModal(false)}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white p-4 border-b flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-gray-800">{assignment.title}</h1>
          <div className="flex items-center gap-4 mt-1">
            <span className="text-sm text-gray-500">{assignment.subject}</span>
            <div className="w-40">
              <div className="flex justify-between text-xs mb-1">
                <span>{wordCount}/{totalWords}</span>
                <span>{progress.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${progress}%` }} />
              </div>
            </div>
            {violationCount > 0 && (
              <span className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded">
                ⚠️ {violationCount}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 bg-gray-100 px-3 py-2 rounded-lg">
            <ClockIcon className="w-4 h-4 text-gray-600" />
            <span className="font-mono text-sm">{formatTime(timeLeft)}</span>
          </div>
          <button onClick={handleSave} disabled={isSaving} className="px-3 py-2 bg-blue-100 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-200 disabled:opacity-50">
            <SaveIcon className="w-4 h-4 inline mr-1" />
            {isSaving ? 'Menyimpan...' : 'Simpan'}
          </button>
          <button onClick={handleSubmit} className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
            Kumpulkan
          </button>
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Editor */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Toolbar */}
          <div className="bg-gray-50 border-b p-2 flex flex-wrap items-center gap-1">
            <button onClick={() => execCommand('undo')} className="p-2 hover:bg-gray-200 rounded" title="Undo">
              <UndoIcon className="w-4 h-4" />
            </button>
            <button onClick={() => execCommand('redo')} className="p-2 hover:bg-gray-200 rounded" title="Redo">
              <RedoIcon className="w-4 h-4" />
            </button>
            <div className="w-px h-6 bg-gray-300 mx-1" />
            <select onChange={(e) => execCommand('fontName', e.target.value)} defaultValue="Times New Roman" className="text-sm border rounded px-2 py-1">
              <option>Times New Roman</option>
              <option>Arial</option>
              <option>Georgia</option>
            </select>
            <select onChange={(e) => execCommand('fontSize', e.target.value)} defaultValue="3" className="text-sm border rounded px-2 py-1 w-14">
              <option value="1">8</option>
              <option value="2">10</option>
              <option value="3">12</option>
              <option value="4">14</option>
              <option value="5">18</option>
            </select>
            <div className="w-px h-6 bg-gray-300 mx-1" />
            <button onClick={() => execCommand('bold')} className={`p-2 rounded ${activeFormats.bold ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-200'}`}>
              <BoldIcon className="w-4 h-4" />
            </button>
            <button onClick={() => execCommand('italic')} className={`p-2 rounded ${activeFormats.italic ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-200'}`}>
              <ItalicIcon className="w-4 h-4" />
            </button>
            <button onClick={() => execCommand('underline')} className={`p-2 rounded ${activeFormats.underline ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-200'}`}>
              <UnderlineIcon className="w-4 h-4" />
            </button>
            <div className="w-px h-6 bg-gray-300 mx-1" />
            <button onClick={() => execCommand('justifyLeft')} className={`p-2 rounded ${activeFormats.justifyLeft ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-200'}`}>
              <AlignLeftIcon className="w-4 h-4" />
            </button>
            <button onClick={() => execCommand('justifyCenter')} className={`p-2 rounded ${activeFormats.justifyCenter ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-200'}`}>
              <AlignCenterIcon className="w-4 h-4" />
            </button>
            <button onClick={() => execCommand('justifyRight')} className={`p-2 rounded ${activeFormats.justifyRight ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-200'}`}>
              <AlignRightIcon className="w-4 h-4" />
            </button>
            <div className="w-px h-6 bg-gray-300 mx-1" />
            <button onClick={() => fileInputRef.current?.click()} className="p-2 hover:bg-gray-200 rounded">
              <ImageIcon className="w-4 h-4" />
            </button>
            <input type="file" ref={fileInputRef} accept="image/*" onChange={handleImageUpload} className="hidden" />
          </div>

          {/* Paper */}
          <div className="flex-1 overflow-auto bg-gray-300 p-6">
            <div
              ref={editorRef}
              contentEditable
              onInput={handleInput}
              onPaste={handlePaste}
              onCopy={handleCopy}
              onCut={handleCopy}
              className="max-w-[21cm] mx-auto bg-white shadow-xl outline-none"
              style={{
                minHeight: '29.7cm',
                padding: '4cm 3cm 3cm 4cm',
                fontFamily: 'Times New Roman',
                fontSize: '12pt',
                lineHeight: 1.5
              }}
              dangerouslySetInnerHTML={{ __html: content }}
              suppressContentEditableWarning
            />
          </div>
        </div>

        {/* Comments Sidebar */}
        <aside className="w-80 border-l bg-white flex flex-col">
          <div className="p-4 border-b">
            <h3 className="font-semibold text-gray-800">Komentar Bimbingan</h3>
          </div>
          <div className="flex-1 overflow-auto p-4 space-y-3">
            {comments.length === 0 ? (
              <p className="text-sm text-gray-500 text-center">Belum ada komentar</p>
            ) : (
              comments.map(comment => (
                <div key={comment.id} className={`p-3 rounded-lg ${
                  comment.author?.role === 'pembimbing' ? 'bg-green-50' : 'bg-blue-50'
                }`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold">{comment.author?.name || 'Anda'}</span>
                    <span className="text-xs text-gray-500 capitalize">{comment.author?.role}</span>
                  </div>
                  <p className="text-sm text-gray-700">{comment.text}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(comment.createdAt).toLocaleString('id-ID')}
                  </p>
                </div>
              ))
            )}
          </div>
          <div className="p-4 border-t">
            <div className="flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Tulis komentar..."
                className="flex-1 px-3 py-2 border rounded-lg text-sm"
                onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
              />
              <button onClick={handleAddComment} className="p-2 bg-blue-600 text-white rounded-lg">
                <SendIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Editor;
