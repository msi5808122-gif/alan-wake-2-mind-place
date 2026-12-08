import React, { useMemo, useState } from 'react';
import { BookOpen, Check, Edit3, FolderTree, Plus, X } from 'lucide-react';
import { LIBRARY_CATEGORIES } from '../engine/knowledgeGraph';
import { localizeBook } from '../i18n/seedTranslationsFa';
import { t, translateCategory } from '../i18n/translations';
import type { AppLang, CourseBook, MindPlaceVault } from '../types/mindplace';

interface LibraryCatalogModalProps {
  lang: AppLang;
  vault: MindPlaceVault;
  onClose: () => void;
  onOpenBook: (book: CourseBook) => void;
  onUpdateBookMeta: (
    bookId: string,
    patch: Partial<Pick<CourseBook, 'title' | 'category' | 'color'>>
  ) => void;
  onCreateVolume: () => void;
}

const SPINE_COLORS = [
  { label: 'Navy Archive', value: '#1c3d5a' },
  { label: 'Forensic Crimson', value: '#782323' },
  { label: 'Cognac Leather', value: '#593b21' },
  { label: 'Forest Green', value: '#1f4d2b' },
  { label: 'Obsidian Violet', value: '#442a59' },
];

export const LibraryCatalogModal: React.FC<LibraryCatalogModalProps> = ({
  lang,
  vault,
  onClose,
  onOpenBook,
  onUpdateBookMeta,
  onCreateVolume,
}) => {
  const ui = t(lang);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editColor, setEditColor] = useState('#1c3d5a');

  const localizedBooks = useMemo(
    () =>
      vault.books.map((raw) => ({
        raw,
        display: localizeBook(raw, lang),
        canonicalCat: raw.category.toUpperCase(),
      })),
    [vault.books, lang]
  );

  const categories = useMemo(() => {
    const set = new Set<string>(LIBRARY_CATEGORIES);
    vault.books.forEach((b) => set.add(b.category.toUpperCase()));
    return Array.from(set);
  }, [vault.books]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof localizedBooks>();
    for (const item of localizedBooks) {
      if (selectedCategory !== 'ALL' && item.canonicalCat !== selectedCategory) continue;
      if (!map.has(item.canonicalCat)) map.set(item.canonicalCat, []);
      map.get(item.canonicalCat)!.push(item);
    }
    return Array.from(map.entries());
  }, [localizedBooks, selectedCategory]);

  const startEdit = (book: CourseBook) => {
    setEditingBookId(book.id);
    setEditTitle(book.title);
    setEditCategory(book.category.toUpperCase());
    setEditColor(book.color);
  };

  const saveEdit = (bookId: string) => {
    onUpdateBookMeta(bookId, {
      title: editTitle.trim(),
      category: editCategory.trim().toUpperCase() || 'GENERAL ARCHIVE',
      color: editColor,
    });
    setEditingBookId(null);
  };

  return (
    <div
      dir={lang === 'fa' ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={ui.catalogHeading}
    >
      <div className="flex h-[84vh] w-full max-w-5xl flex-col overflow-hidden rounded border border-[#d4a373]/45 bg-[#120e0b] shadow-2xl">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d4a373]/25 bg-[#19130e] px-5 py-3.5">
          <div>
            <div className="font-mono-code text-[11px] font-semibold tracking-widest text-[#e89e43] uppercase">
              {ui.catalogEyebrow}
            </div>
            <h2 className="font-display text-2xl font-bold text-[#fff4e2]">
              {ui.catalogHeading}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onCreateVolume();
              }}
              className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#d84545] bg-[#b82b2b] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#cf3737]"
            >
              <Plus className="h-3.5 w-3.5" />
              {ui.newCourseVolume}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#d4a373]/30 bg-[#1f1712] px-3 py-1.5 text-xs text-[#e8dccb] hover:border-[#e89e43]"
            >
              <X className="h-3.5 w-3.5" />
              {ui.close}
            </button>
          </div>
        </header>

        {/* Category Filter Strip */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[#d4a373]/15 bg-[#16110d] px-5 py-2.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`font-mono-code rounded-sm border px-2.5 py-1 text-[11px] ${
              selectedCategory === 'ALL'
                ? 'border-[#e89e43] bg-[#e89e43] font-semibold text-[#120d09]'
                : 'border-[#d4a373]/25 bg-[#1e1712] text-[#cfc2b2] hover:border-[#e89e43]'
            }`}
          >
            {ui.allCategories} ({vault.books.length})
          </button>
          {categories
            .filter((c) => vault.books.some((b) => b.category.toUpperCase() === c))
            .map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`font-mono-code rounded-sm border px-2.5 py-1 text-[11px] ${
                  selectedCategory === cat
                    ? 'border-[#e89e43] bg-[#e89e43] font-semibold text-[#120d09]'
                    : 'border-[#d4a373]/25 bg-[#1e1712] text-[#cfc2b2] hover:border-[#e89e43]'
                }`}
              >
                {translateCategory(cat, lang)}
              </button>
            ))}
        </div>

        <div className="mindplace-scroll flex-1 space-y-6 overflow-y-auto p-5">
          {grouped.map(([category, items]) => (
            <section key={category} className="space-y-3">
              <div className="font-mono-code flex items-center gap-2 border-b border-[#d4a373]/20 pb-1.5 text-xs font-semibold tracking-wider text-[#e89e43] uppercase">
                <FolderTree className="h-3.5 w-3.5" />
                {translateCategory(category, lang)}
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {items.map(({ raw, display }) => {
                  const isEditing = editingBookId === raw.id;
                  return (
                    <div
                      key={raw.id}
                      className="flex flex-col justify-between rounded-sm border border-[#d4a373]/25 bg-[#18120e] p-4"
                    >
                      {isEditing ? (
                        <div className="space-y-2.5">
                          <input
                            type="text"
                            dir="auto"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="w-full rounded-sm border border-[#d4a373]/30 bg-[#120e0b] px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#e89e43]"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <select
                              value={editCategory}
                              onChange={(e) => setEditCategory(e.target.value)}
                              className="font-mono-code rounded-sm border border-[#d4a373]/30 bg-[#120e0b] px-2 py-1.5 text-[11px] text-white"
                            >
                              {categories.map((c) => (
                                <option key={c} value={c}>
                                  {translateCategory(c, lang)}
                                </option>
                              ))}
                            </select>
                            <select
                              value={editColor}
                              onChange={(e) => setEditColor(e.target.value)}
                              className="font-mono-code rounded-sm border border-[#d4a373]/30 bg-[#120e0b] px-2 py-1.5 text-[11px] text-white"
                            >
                              {SPINE_COLORS.map((c) => (
                                <option key={c.value} value={c.value}>
                                  {c.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingBookId(null)}
                              className="font-mono-code rounded-sm border border-white/15 px-2.5 py-1 text-[11px] text-[#cbbba8]"
                            >
                              {ui.cancel}
                            </button>
                            <button
                              type="button"
                              onClick={() => saveEdit(raw.id)}
                              className="font-mono-code inline-flex items-center gap-1 rounded-sm border border-[#e89e43] bg-[#e89e43] px-2.5 py-1 text-[11px] font-semibold text-[#120d09]"
                            >
                              <Check className="h-3 w-3" />
                              {ui.save}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className="h-3 w-3 rounded-xs border border-white/25"
                                  style={{ backgroundColor: raw.color }}
                                />
                                <span className="font-mono-code text-xs font-semibold text-[#e89e43]">
                                  {raw.courseCode}
                                </span>
                              </div>
                              <span className="font-mono-code text-[11px] text-[#9b8977]">
                                {display.chapters.length} {ui.chaptersCount}
                              </span>
                            </div>
                            <h3 dir="auto" className="mt-1.5 text-sm font-semibold text-[#fff4e2]">
                              {display.title}
                            </h3>
                            <p dir="auto" className="mt-1 text-xs leading-5 text-[#bfb09e]">
                              {display.description}
                            </p>
                          </div>

                          <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-3">
                            <button
                              type="button"
                              onClick={() => startEdit(display)}
                              className="font-mono-code inline-flex items-center gap-1 rounded-sm border border-[#d4a373]/25 bg-[#211812] px-2.5 py-1 text-[11px] text-[#dfd5c7] hover:border-[#e89e43]"
                            >
                              <Edit3 className="h-3 w-3" />
                              {ui.editCategory}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenBook(raw);
                              }}
                              className="font-mono-code inline-flex items-center gap-1.5 rounded-sm border border-[#e89e43]/60 bg-[#2a1d12] px-3 py-1 text-xs font-medium text-[#f5be72] hover:bg-[#3a2819]"
                            >
                              <BookOpen className="h-3.5 w-3.5" />
                              {ui.openBook}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
