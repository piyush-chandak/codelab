import React, { useState } from 'react';
import { FileText, FolderKanban, Plus, Tag, X } from 'lucide-react';
import { getTagBadgeClass, normalizeTag } from '../../utils/tags';

interface FileMetaBarProps {
  fileLabel: string;
  fileDescription: string;
  onFileDescriptionChange: (desc: string) => void;
  fileTags: string[];
  onAddFileTag: (tag: string) => void;
  onRemoveFileTag: (tag: string) => void;
  projectTags: string[];
  onAddProjectTag: (tag: string) => void;
  onRemoveProjectTag: (tag: string) => void;
}

export const FileMetaBar: React.FC<FileMetaBarProps> = ({
  fileLabel,
  fileDescription,
  onFileDescriptionChange,
  fileTags,
  onAddFileTag,
  onRemoveFileTag,
  projectTags,
  onAddProjectTag,
  onRemoveProjectTag,
}) => {
  const [fileTagInput, setFileTagInput] = useState('');
  const [projectTagInput, setProjectTagInput] = useState('');

  const submitFileTag = () => {
    const clean = normalizeTag(fileTagInput);
    if (clean) {
      onAddFileTag(clean);
      setFileTagInput('');
    }
  };

  const submitProjectTag = () => {
    const clean = normalizeTag(projectTagInput);
    if (clean) {
      onAddProjectTag(clean);
      setProjectTagInput('');
    }
  };

  return (
    <div className="flex flex-col gap-2 border-b border-neutral-200 bg-neutral-50/90 px-3 py-2 text-xs dark:border-slate-800 dark:bg-[#0f1520]">
      {/* File Description */}
      <div className="flex items-center gap-2">
        <span className="flex shrink-0 items-center gap-1 text-[11px] font-medium text-neutral-500 dark:text-slate-400">
          <FileText className="h-3.5 w-3.5 text-cyan-500" />
          <span>{fileLabel}</span>
        </span>
        <input
          type="text"
          value={fileDescription}
          onChange={(e) => onFileDescriptionChange(e.target.value)}
          placeholder="Add a description for this file or code snippet..."
          className="h-6 flex-1 rounded border border-neutral-200 bg-white px-2 text-[11px] text-neutral-800 outline-none placeholder:text-neutral-400 focus:border-indigo-500 dark:border-slate-700/80 dark:bg-[#0b0f17] dark:text-slate-200 dark:placeholder:text-slate-500"
        />
      </div>

      {/* File Tags & Project Tags */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        {/* File / Snippet Tags */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-slate-400">
            <Tag className="h-3 w-3 text-indigo-400" />
            File Tags
          </span>
          {fileTags.map((tag) => (
            <span
              key={tag}
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${getTagBadgeClass(
                tag,
              )}`}
            >
              #{tag}
              <button
                type="button"
                onClick={() => onRemoveFileTag(tag)}
                aria-label={`Remove file tag ${tag}`}
                className="opacity-70 hover:opacity-100"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </span>
          ))}
          <div className="flex items-center rounded-full border border-dashed border-neutral-300 bg-white px-2 py-0.5 dark:border-slate-700 dark:bg-[#0b0f17]">
            <input
              type="text"
              value={fileTagInput}
              onChange={(e) => setFileTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',') {
                  e.preventDefault();
                  submitFileTag();
                }
              }}
              placeholder="+ file tag"
              className="w-16 bg-transparent text-[10px] outline-none placeholder:text-neutral-400 dark:text-slate-200"
            />
            {fileTagInput.trim() && (
              <button
                type="button"
                onClick={submitFileTag}
                className="text-indigo-500 hover:text-indigo-400"
              >
                <Plus className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {/* Project Tags */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-slate-400">
            <FolderKanban className="h-3 w-3 text-emerald-400" />
            Project Tags
          </span>
          {projectTags.map((tag) => (
            <span
              key={tag}
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${getTagBadgeClass(
                tag,
              )}`}
            >
              #{tag}
              <button
                type="button"
                onClick={() => onRemoveProjectTag(tag)}
                aria-label={`Remove project tag ${tag}`}
                className="opacity-70 hover:opacity-100"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </span>
          ))}
          <div className="flex items-center rounded-full border border-dashed border-neutral-300 bg-white px-2 py-0.5 dark:border-slate-700 dark:bg-[#0b0f17]">
            <input
              type="text"
              value={projectTagInput}
              onChange={(e) => setProjectTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',') {
                  e.preventDefault();
                  submitProjectTag();
                }
              }}
              placeholder="+ project tag"
              className="w-20 bg-transparent text-[10px] outline-none placeholder:text-neutral-400 dark:text-slate-200"
            />
            {projectTagInput.trim() && (
              <button
                type="button"
                onClick={submitProjectTag}
                className="text-emerald-500 hover:text-emerald-400"
              >
                <Plus className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
